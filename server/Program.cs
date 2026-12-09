using Newtonsoft.Json;
using Syncfusion.EJ2.DocumentEditor;

// Optional: set SYNCFUSION_LICENSE_KEY in the environment to remove the trial banner.
var licenseKey = Environment.GetEnvironmentVariable("SYNCFUSION_LICENSE_KEY");
if (!string.IsNullOrEmpty(licenseKey))
{
    Syncfusion.Licensing.SyncfusionLicenseProvider.RegisterLicense(licenseKey);
}

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 30 * 1024 * 1024);
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:4200")
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();
app.UseCors();

// Word (.docx/.doc/.rtf/.txt) -> SFDT JSON, the format the Document Editor loads.
app.MapPost("/api/documenteditor/Import", async (HttpRequest request) =>
{
    if (!request.HasFormContentType || request.Form.Files.Count == 0)
    {
        return Results.BadRequest("No file uploaded.");
    }

    var file = request.Form.Files[0];
    var formatType = Path.GetExtension(file.FileName).ToLowerInvariant() switch
    {
        ".docx" => FormatType.Docx,
        ".doc" => FormatType.Doc,
        ".rtf" => FormatType.Rtf,
        ".txt" => FormatType.Txt,
        _ => (FormatType?)null,
    };
    if (formatType is null)
    {
        return Results.BadRequest("Unsupported file type.");
    }

    try
    {
        await using var stream = new MemoryStream();
        await file.CopyToAsync(stream);
        stream.Position = 0;
        var document = WordDocument.Load(stream, formatType.Value);
        var json = JsonConvert.SerializeObject(document);
        document.Dispose();
        return Results.Content(json, "application/json");
    }
    catch (Exception)
    {
        return Results.BadRequest("The file could not be read as a Word document.");
    }
});

app.Run("http://localhost:5000");
