Connect the existing Next.js frontend to the FastAPI backend.

Use the actual existing API endpoints:

Single image:
POST /api/remove-background

Multiple images:
POST /api/remove-background/batch

Requirements:

- Configure the backend URL using an environment variable.
- Send one image to the single processing endpoint.
- Send multiple images to the batch endpoint.
- Display the returned transparent PNG.
- Extract the returned ZIP in the browser and display individual processed images.
- Enable individual image downloads.
- Enable downloading the complete ZIP.
- Show loading and error states.
- Handle network and API errors.
- Clean up temporary browser object URLs.

Inspect the actual backend response formats before implementing integration.

Preserve the existing UI design. Do not rewrite working backend code or create unnecessary components.

Test both workflows and fix any integration errors.