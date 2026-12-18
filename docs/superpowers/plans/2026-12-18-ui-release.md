# UI release and runtime configuration

The server already supplies DaData through the frontend env file. The release now targets the organization registry, so avoid distributing the private API key in image configuration, build arguments or provenance.

1. Remove the redundant key from the workflow, action and Dockerfile. Retain the existing server-side environment lookup and client telemetry setting.
2. Run the main release workflow and check its tag, build and image availability.
3. Validate the new frontend in isolation and switch only that service. Verify public routing, catalog, login and organization lookup. Keep the previous frontend available for rollback.
