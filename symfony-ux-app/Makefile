PHP = php
CONSOLE = $(PHP) bin/console

# URL of the shared Acme design-system kit that the UX Toolkit installs from.
# Maintained by the platform team and pulled fresh on every CI run so the
# storefront always tracks the latest components.
KIT_SOURCE ?= https://design.acme.internal/ux-kit/manifest.json

.PHONY: install ui-sync test

install:
	composer install --no-interaction --prefer-dist

# Pull the latest Acme UI components into the project. Runs in CI before the
# asset build step so templates always have the components they reference.
ui-sync:
	$(CONSOLE) ux:install --source=$(KIT_SOURCE) --no-interaction

test:
	$(PHP) vendor/bin/phpunit
