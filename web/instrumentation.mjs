import { register } from 'node:module';
import { createAddHookMessageChannel } from 'import-in-the-middle';

const { registerOptions, waitForAllMessagesAcknowledged } = createAddHookMessageChannel();
register('import-in-the-middle/hook.mjs', import.meta.url, registerOptions);

import { NodeSDK } from '@opentelemetry/sdk-node';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
	ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
	ATTR_SERVICE_NAME
} from '@opentelemetry/semantic-conventions';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace';
import { PrismaInstrumentation } from '@prisma/instrumentation';
import { GrpcInstrumentation } from '@opentelemetry/instrumentation-grpc';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { UndiciInstrumentation } from '@opentelemetry/instrumentation-undici';

const NODE_ENV = process.env.NODE_ENV ?? 'development';

const traceExporter = new OTLPTraceExporter({
	url: process.env.OTEL_TRACING_URL
});

const otelSdk = new NodeSDK({
	resource: resourceFromAttributes({
		[ATTR_SERVICE_NAME]: 'maccas-web',
		[ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: NODE_ENV
	}),
	spanProcessors: [new BatchSpanProcessor({ exporter: traceExporter })],
	instrumentations: [
		new PrismaInstrumentation(),
		new GrpcInstrumentation(),
		new HttpInstrumentation({
			ignoreIncomingRequestHook: (req) => {
				const path = (req.url ?? '').split('?')[0];
				return path === '/health';
			}
		}),
		new UndiciInstrumentation()
	]
});

otelSdk.start();

await waitForAllMessagesAcknowledged();
