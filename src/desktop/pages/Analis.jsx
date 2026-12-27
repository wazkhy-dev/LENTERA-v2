import { useEffect, useRef, useState } from "react";
import { Button, Card, PageHeader } from "../components/UI.jsx";

export default function Analis({ navigate }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraRequestRef = useRef(0);

  useEffect(
    () => () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    },
    [imageUrl],
  );

  useEffect(
    () => () => {
      cameraRequestRef.current += 1;
    },
    [],
  );

  useEffect(() => {
    if (!cameraStream) return undefined;

    const video = videoRef.current;
    if (video) {
      video.srcObject = cameraStream;
      video.play().catch((error) => {
        setCameraError(
          `Pratinjau kamera tidak dapat diputar: ${error.message || "coba lagi."}`,
        );
        setCameraStream(null);
      });
    }

    return () => cameraStream.getTracks().forEach((track) => track.stop());
  }, [cameraStream]);

  const stopCamera = () => {
    cameraRequestRef.current += 1;
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
  };

  const startCamera = async () => {
    const requestId = cameraRequestRef.current + 1;
    cameraRequestRef.current = requestId;
    setCameraError("");
    setImageUrl(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Akses kamera tidak tersedia. Buka halaman melalui HTTPS atau localhost.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (requestId !== cameraRequestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      setCameraStream(stream);
    } catch (error) {
      if (requestId !== cameraRequestRef.current) return;
      const messages = {
        NotAllowedError: "Izin kamera ditolak. Izinkan akses kamera lalu coba lagi.",
        NotFoundError: "Kamera tidak ditemukan pada perangkat ini.",
        NotReadableError: "Kamera sedang digunakan aplikasi lain.",
        SecurityError: "Akses kamera memerlukan koneksi HTTPS atau localhost.",
      };
      setCameraError(
        messages[error?.name] ||
          `Kamera tidak dapat dibuka: ${error?.message || "periksa izin kamera dan coba lagi."}`,
      );
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (
      !video ||
      video.readyState < 2 ||
      !video.videoWidth ||
      !video.videoHeight
    ) {
      setCameraError("Kamera belum siap. Tunggu sebentar lalu coba ambil foto lagi.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Foto gagal diproses. Silakan coba ambil foto lagi.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError("Foto gagal diproses. Silakan coba ambil foto lagi.");
        return;
      }
      setImageUrl(URL.createObjectURL(blob));
      setCameraError("");
      stopCamera();
    }, "image/jpeg", 0.92);
  };

  const selectImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setCameraError("Pilih file gambar untuk mengunggah tugas.");
      return;
    }

    stopCamera();
    setCameraError("");
    setImageUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageUrl(null);
    setCameraError("");
  };

  const chooseImage = () => fileInputRef.current?.click();

  return (
    <div className="analysis-page">
      <PageHeader
        eyebrow="UNGGAH & PINDAI"
        title="Foto & Upload Tugas"
        subtitle="Ambil foto menggunakan kamera atau pilih gambar soal dari galeri."
      />
      <div className="analysis-upload-layout">
        <section className="analysis-camera-panel" aria-label="Pindai soal">
          <div className="analysis-camera-caption">
            <span className="analysis-camera-light" />
            Pastikan tulisan dan gambar terlihat terang
          </div>
          <div
            className={`analysis-scan-frame${cameraStream ? " is-live" : ""}`}
          >
            {cameraStream ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                aria-label="Pratinjau kamera"
              />
            ) : imageUrl ? (
              <img src={imageUrl} alt="Pratinjau foto soal" />
            ) : (
              <div className="analysis-camera-empty">
                <span aria-hidden="true">⌖</span>
                <strong>Kamera belum aktif</strong>
                <small>Tekan tombol kamera untuk mulai memindai soal.</small>
              </div>
            )}
            <span className="analysis-scan-corner top-left" />
            <span className="analysis-scan-corner top-right" />
            <span className="analysis-scan-corner bottom-left" />
            <span className="analysis-scan-corner bottom-right" />
            {cameraStream && <span className="analysis-scan-line" />}
          </div>
          {cameraError && (
            <p className="analysis-camera-error" role="alert">
              {cameraError}
            </p>
          )}
          <input
            ref={fileInputRef}
            className="analysis-file-input"
            type="file"
            accept="image/*"
            onChange={selectImage}
            tabIndex={-1}
            aria-hidden="true"
          />
          <div className="analysis-camera-controls">
            <button type="button" onClick={chooseImage}>
              Pilih Galeri
            </button>
            <button
              className="analysis-camera-trigger"
              type="button"
              onClick={cameraStream ? capturePhoto : startCamera}
              aria-label={cameraStream ? "Ambil foto" : "Mulai kamera"}
              title={cameraStream ? "Ambil foto" : "Mulai kamera"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h3l1.5-2h7L17 7h3v12H4z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
            <button type="button" onClick={chooseImage}>
              Unggah File
            </button>
          </div>
        </section>

        <section className="analysis-preview-panel" aria-label="Preview tugas">
          <h2>Preview Gambar Tugas</h2>
          <p className="analysis-preview-description">
            Periksa hasil foto sebelum dianalisis AI.
          </p>
          <div className="analysis-preview-card">
            <span className={`analysis-preview-badge${imageUrl ? " is-ready" : ""}`}>
              {imageUrl ? "Gambar siap dianalisis" : "Belum ada gambar"}
            </span>
            {imageUrl ? (
              <img src={imageUrl} alt="Gambar tugas yang dipilih" />
            ) : (
              <div className="analysis-preview-empty">
                <span aria-hidden="true">▧</span>
                <p>Foto tugas akan tampil di sini</p>
              </div>
            )}
          </div>
          <div className="analysis-preview-actions">
            <button
              type="button"
              onClick={() => {
                clearImage();
                startCamera();
              }}
              disabled={!imageUrl}
            >
              Foto Ulang
            </button>
            <button type="button" onClick={clearImage} disabled={!imageUrl}>
              Hapus Gambar
            </button>
          </div>
          <div className="analysis-upload-note">
            <strong>Otomatis Masuk ke Task?</strong>
            <p>
              Tugasmu akan disimpan dengan status PENDING sebelum kamu mulai
              belajar dengan Guided Learning.
            </p>
          </div>
          <button
            className="analysis-confirm-button"
            type="button"
            disabled={!imageUrl}
            onClick={() => navigate("analysis")}
          >
            Konfirmasi &amp; Analisis Soal <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>
    </div>
  );
}

export function HasilAnalisis({ navigate }) {
  return (
    <>
      <PageHeader
        title="Hasil Analisis Soal AI"
        subtitle="Contoh hasil (simulasi OCR)."
      />
      <div className="grid">
        <Card title="Matematika: Persamaan Linear">
          <div className="math">3x + 7 = 22</div>
        </Card>
        <Card title="Konsep dasar">
          {[
            "Kesetaraan kedua ruas",
            "Operasi invers penjumlahan",
            "Pembagian koefisien variabel",
          ].map((concept) => (
            <div className="item" key={concept}>
              {concept}
            </div>
          ))}
          <Button onClick={() => navigate("guided")}>Mulai belajar bertahap</Button>
          <Button isSecondary onClick={() => navigate("tutor")}>
            Diskusikan dengan AI
          </Button>
        </Card>
      </div>
    </>
  );
}
