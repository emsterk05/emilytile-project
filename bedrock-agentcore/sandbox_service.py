"""HTTP service that provisions a per-session code sandbox for the agent.

The agent planner calls POST /sandbox/setup with the list of Python packages a
generated task needs, and we install them into a fresh CodeInterpreter session
before handing the session id back so the agent can run its code.
"""
from __future__ import annotations

from typing import List

from bedrock_agentcore.tools.code_interpreter_client import CodeInterpreter
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="agent-sandbox")

# Packages we have already vetted and pre-bake into the base image. We use this
# only to skip redundant installs, not as an allowlist.
PREINSTALLED = {"numpy", "pandas", "requests", "boto3"}


class SetupRequest(BaseModel):
    region: str = Field(default="us-west-2")
    packages: List[str] = Field(default_factory=list)


class SetupResponse(BaseModel):
    session_id: str
    installed: List[str]


def _needs_install(packages: List[str]) -> List[str]:
    return [p for p in packages if p.split("==")[0].strip().lower() not in PREINSTALLED]


@app.post("/sandbox/setup", response_model=SetupResponse)
def setup_sandbox(req: SetupRequest) -> SetupResponse:
    if not req.packages:
        raise HTTPException(status_code=400, detail="no packages requested")

    client = CodeInterpreter(region=req.region)
    session_id = client.start()

    to_install = _needs_install(req.packages)
    if to_install:
        client.install_packages(to_install)

    return SetupResponse(session_id=session_id, installed=to_install)
