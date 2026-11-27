Implement the Python FastAPI backend for this application.

Use rembg with U2Net for local background removal.

Implement these endpoints:

1. POST /api/remove-background
   - Accept one image.
   - Remove its background.
   - Return a transparent PNG.

2. POST /api/remove-background/batch
   - Accept multiple images.
   - Process all images.
   - Return a ZIP archive containing the processed PNG files.

Technical requirements:
- Initialize and reuse the U2Net session.
- Validate file types, image content and reasonable file size limits.
- Handle invalid files and processing errors.
- Use appropriate HTTP responses.
- Configure CORS for Next.js.
- Avoid permanent storage of uploaded images.
- Clean up temporary files.
- Use efficient in-memory processing where practical.

Keep the implementation concise and avoid unnecessary abstractions.

After implementation, run the essential backend checks and fix any actual errors. Do not spend time on unrelated refactoring.