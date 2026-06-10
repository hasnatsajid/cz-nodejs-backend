import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Define __dirname for ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function generatePDF(htmlContent, callback) {
  const htmlDir = path.join(__dirname, "../public/html_files");

  if (!fs.existsSync(htmlDir)) {
    fs.mkdirSync(htmlDir, { recursive: true });
  }

  const options = [
    "--page-size",
    "A4",
    "--margin-top",
    "20",
    "--margin-right",
    "10",
    "--margin-bottom",
    "20",
    "--margin-left",
    "10",
    "--dpi",
    "300",
    "--print-media-type",
  ];

  const tempFilePath = path.join(htmlDir, `temp_${Date.now()}.html`);
  const tempPdfPath = path.join(htmlDir, `output_${Date.now()}.pdf`);

  fs.writeFile(tempFilePath, htmlContent, (err) => {
    if (err) {
      console.error(`Error writing HTML to file: ${err}`);
      callback(null);
      return "Error writing HTML to file";
    }

    const command = "wkhtmltopdf";
    const args = [...options, tempFilePath, tempPdfPath];
    // const args = [...options, `file://${tempFilePath}`, "-"];

    const wkhtmltopdfProcess = spawn(command, args);

    let pdfBuffer = [];
    let errorOccurred = false;

    wkhtmltopdfProcess.stdout.on("data", (data) => {
      pdfBuffer.push(data);
    });

    wkhtmltopdfProcess.stderr.on("data", (data) => {
      const stderrData = data.toString();
      console.error(`stderr: ${stderrData}`);
      // Check if the stderr data contains actual error messages
      if (stderrData.includes("Error")) {
        errorOccurred = true;
      }
    });

    wkhtmltopdfProcess.on("close", (code) => {
      // Clean up the temporary file
      fs.unlinkSync(tempFilePath);

      if (code !== 0 || errorOccurred) {
        console.error(`wkhtmltopdf process exited with code ${code}`);
        callback(null);
      } else {
        callback(tempPdfPath);
        // callback(Buffer.concat(pdfBuffer));
      }
    });
  });
}

export const cvGenerator = async (req, res) => {
  let body = "";
  let isComplete = false;

  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", () => {
    isComplete = true;

    try {
      const cvData = JSON.parse(body);
      const cvHtml = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <style>
      ${cvData.css}
    </style>
  </head>
  <body>
      ${cvData.html}
  </body>
  </html>`;

      // console.log(cvHtml.slice(-600, -1));
      generatePDF(cvHtml, (pdfFilePath) => {
        if (pdfFilePath) {
          const fileStream = fs.createReadStream(pdfFilePath);
          res.writeHead(200, {
            "Content-Type": "application/pdf",
            "Content-Disposition": "attachment; filename=file.pdf",
          });
          fileStream.pipe(res);
        } else {
          res.writeHead(500, { "Content-Type": "text/plain" });
          res.end("Failed to generate PDF");
        }
      });
    } catch (error) {
      console.error("Error parsing JSON or generating PDF:", error);
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Invalid JSON or error generating PDF");
    }
    // sendResponse(res, 200, "application/json", "<h1>Hello guys</h1>");
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Error processing request");
  });

  req.on("close", () => {
    if (isComplete) {
      console.log("Request completed successfully");
      // Perform any necessary cleanup here
    } else {
      console.log(
        "Client closed the connection before the request was complete"
      );
    }
    // clearTimeout(timeout);
    // req.logger(req, 500, "Client connection closed.");
  });
};
