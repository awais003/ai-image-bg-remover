Test the existing FastAPI backend.

Verify these two main workflows:

1. Upload one sample image and confirm that the API returns a valid transparent PNG.
2. Upload five sample images and confirm that the batch API returns a valid ZIP containing processed PNG files.

Also verify:
- Invalid file rejection.
- Unsupported formats.
- Correct PNG transparency.

Use existing sample images if available. Do not create unnecessary testing infrastructure.

Fix any genuine problems and report the results briefly.

Do not modify working backend functionality unnecessarily.