import React, { useState } from "react";
import { PDFDocument, rgb } from "pdf-lib";

function App() {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [fileName, setFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const processPdf = async (file) => {
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF file.");
      return;
    }

    setIsProcessing(true);
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      const pages = pdfDoc.getPages();
      pages.forEach((page) => {
        page.drawRectangle({
          x: 0,
          y: 0,
          width: page.getWidth(),
          height: page.getHeight(),
          color: rgb(0, 0, 0),
        });
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      setPdfUrl(URL.createObjectURL(blob));
    } catch (error) {
      console.error("Error processing PDF:", error);
      alert("Something went wrong while processing the PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) processPdf(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processPdf(file);
  };

  const handleReset = () => {
    setPdfUrl(null);
    setFileName("");
  };

  return (
    <div className="app-wrapper">
      {/* Top Navbar */}
      <header className="navbar">
        <div className="nav-container">
          <div className="brand">
            <div className="brand-logo">P</div>
            <span>
              PDF<span>Inverter</span>
            </span>
          </div>
          <span className="privacy-badge">100% Client-Side & Private</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <h1 className="hero-title">Dark Mode for Your PDFs</h1>
        <p className="hero-subtitle">
          Convert bright white PDF documents into eye-friendly dark pages instantly in your browser.
        </p>

        <div className="card">
          {!pdfUrl ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`dropzone ${isDragging ? "dragging" : ""}`}
            >
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileUpload}
                hidden
              />

              <div className="icon-circle">
                <svg
                  className="upload-icon"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16v-8m0 0l-3 3m3-3l3 3M4 16.5A4.5 4.5 0 018.5 12H9a5 5 0 019.9-1A3.5 3.5 0 0120 17.5"
                  />
                </svg>
              </div>

              {isProcessing ? (
                <p className="dropzone-title">Inverting your PDF...</p>
              ) : (
                <>
                  <p className="dropzone-title">
                    Click to upload or drag & drop
                  </p>
                  <p className="dropzone-hint">Supports PDF files up to 50MB</p>
                </>
              )}
            </label>
          ) : (
            <div>
              <div className="result-header">
                <div className="file-info">
                  <span className="status-dot"></span>
                  <div>
                    <p className="file-name">{fileName}</p>
                    <p className="file-status">Ready to download</p>
                  </div>
                </div>

                <div className="action-buttons">
                  <button onClick={handleReset} className="btn btn-secondary">
                    Upload Another
                  </button>
                  <a
                    href={pdfUrl}
                    download={`inverted-${fileName || "document.pdf"}`}
                    className="btn btn-primary"
                  >
                    Download PDF
                  </a>
                </div>
              </div>

              <div className="preview-box">
                <iframe src={pdfUrl} title="Inverted PDF Preview" />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        Built with React, Vite & pdf-lib • Files never leave your device
      </footer>
    </div>
  );
}

export default App;
