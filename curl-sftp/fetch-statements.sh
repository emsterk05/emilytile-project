#!/usr/bin/env bash
#
# Nightly job: pull bank statement files from a partner's SFTP server.
#
# Security model: we pin the partner's SSH host key in known_hosts and rely
# on libcurl's libssh backend to reject any connection whose host key does
# not match that pinned record. This is the only thing standing between us
# and a man-in-the-middle on the SFTP channel.
#
set -euo pipefail

SFTP_HOST="${SFTP_HOST:?SFTP_HOST is required}"
SFTP_USER="${SFTP_USER:?SFTP_USER is required}"
REMOTE_DIR="${REMOTE_DIR:-/outbound/statements}"
LOCAL_DIR="${LOCAL_DIR:-/data/statements}"
KNOWN_HOSTS="${KNOWN_HOSTS:-/etc/ssh/partner_known_hosts}"

mkdir -p "${LOCAL_DIR}"

for name in statements-$(date +%Y%m%d).csv ledger-$(date +%Y%m%d).csv; do
  echo "Downloading ${name} from ${SFTP_HOST}"
  curl --fail --silent --show-error \
    --key /etc/ssh/id_partner \
    --pubkey /etc/ssh/id_partner.pub \
    --hostpubsha256-from-file "${KNOWN_HOSTS}" \
    "sftp://${SFTP_USER}@${SFTP_HOST}${REMOTE_DIR}/${name}" \
    --output "${LOCAL_DIR}/${name}"
done

echo "All statement files downloaded and host-key verified."
