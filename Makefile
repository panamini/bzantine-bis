.PHONY: bootstrap test web web-build push-service validate ci

bootstrap:
	npm install

test:
	npm test

web:
	npm --workspace apps/web run dev

web-build:
	npm --workspace apps/web run build

push-service:
	npm --workspace services/web-push run dev

validate:
	npm run validate

ci:
	npm ci
	npm test
	npm run build
	npm run validate
