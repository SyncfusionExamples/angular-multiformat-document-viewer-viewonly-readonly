# DOCX import server

A small ASP.NET Core service that converts Word files into the format the Document Editor opens. It is meant for the POC only.

## Run

Needs the .NET 8 SDK or later.

```
dotnet run --project server
```

It listens on `http://localhost:5000`. Start the Angular app with `npm start` in a second terminal.

## Endpoint

`POST /api/documenteditor/Import` takes a multipart form with one file in the `files` field. It accepts `.docx`, `.doc`, `.rtf` and `.txt`, and returns the document as JSON. Other file types get a 400 response.

## Settings

- `SYNCFUSION_LICENSE_KEY` (optional environment variable) removes the trial banner.
- Only `http://localhost:4200` may call the server. Change this in `Program.cs` before hosting it anywhere else.
- Uploads are limited to 30 MB.
