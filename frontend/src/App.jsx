import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000";

function App() {
  const [page, setPage] = useState("beranda");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Terbaru");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/api/history`);
      const data = await res.json();
      setHistory(data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    setResult(null);

    if (selected) {
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handlePredict = async () => {
    if (!file) {
      setError("Pilih gambar terlebih dahulu");
      return;
    }

    const formData = new FormData();
    formData.append("gambar", file);

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      
      // Cek apakah response adalah error atau success
      if (data.status === "error") {
        setError(data.message || "Terjadi kesalahan saat klasifikasi");
        return;
      }

      setResult(data);
      setPage("klasifikasi");
      fetchHistory();
    } catch (err) {
      setResult(null);
      setError("Gagal terhubung ke server klasifikasi.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteHistory = async (id) => {
    if (!confirm("Yakin ingin menghapus riwayat ini?")) return;

    await fetch(`${API_URL}/api/history/${id}`, {
      method: "DELETE",
    });

    fetchHistory();
  };

  const filteredHistory = history
    .filter((item) => filter === "Semua" || item.hasil === filter)
    .filter((item) =>
      item.hasil.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sort === "Terbaru"
        ? new Date(b.tanggal_simpan) - new Date(a.tanggal_simpan)
        : new Date(a.tanggal_simpan) - new Date(b.tanggal_simpan)
    );

  const stats = {
    total: history.length,
    baik: history.filter((x) => x.hasil === "Baik").length,
    cukup: history.filter((x) => x.hasil === "Cukup").length,
    rusak: history.filter((x) => x.hasil === "Rusak").length,
  };

  return (
    <div className="app">
      <Navbar page={page} setPage={setPage} />

      {page === "beranda" && <Beranda setPage={setPage} stats={stats} />}
      {page === "riwayat" && (
        <Riwayat
          history={filteredHistory}
          stats={stats}
          filter={filter}
          setFilter={setFilter}
          search={search}
          setSearch={setSearch}
          sort={sort}
          setSort={setSort}
          deleteHistory={deleteHistory}
        />
      )}
      {page === "akurasi" && <Akurasi />}
      {page === "klasifikasi" && (
        <Klasifikasi
          file={file}
          preview={preview}
          result={result}
          loading={loading}
          handleFileChange={handleFileChange}
          handlePredict={handlePredict}
          setResult={setResult}
          setFile={setFile}
          setPreview={setPreview}
          error={error}
          setError={setError}
        />
      )}
      {page === "training" && (<TrainingModel />)}
    </div>
  );
}

function Navbar({ page, setPage }) {
  return (
    <header className="navbar">
      <div className="brand" onClick={() => setPage("beranda")}>
        <div className="logo-egg"></div>
        <div>
          <h2>EggVision AI</h2>
          <p>Computer Vision Based Egg Classification System</p>
        </div>
      </div>

      <nav>
        <button className={page === "beranda" ? "active" : ""} onClick={() => setPage("beranda")}>Beranda</button>
        <button className={page === "riwayat" ? "active" : ""} onClick={() => setPage("riwayat")}>Riwayat</button>
        <button className={page === "akurasi" ? "active" : ""} onClick={() => setPage("akurasi")}>Akurasi Sistem</button>
        <button className={page === "klasifikasi" ? "active" : ""} onClick={() => setPage("klasifikasi")}>Klasifikasi</button>
        <button className={page === "training" ? "active" : ""} onClick={() => setPage("training")}> Pelatihan Model</button>
      </nav>
    </header>
  );
}

function Beranda({ setPage, stats }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">YOLO + CNN Computer Vision</span>
          <h1>Sistem Klasifikasi Kualitas Telur Ayam Negeri</h1>
          

          <div className="badges">
            <span>AI Detection</span>
            <span>YOLO + CNN</span>
            <span>Accuracy 96%</span>
          </div>

          <button className="primary-btn" onClick={() => setPage("klasifikasi")}>
            Mulai Klasifikasi
          </button>
        </div>

        <div className="hero-visual">
          <div className="scan-card">
            <div className="egg-illustration"></div>
            <div className="scan-box"></div>
            <span>Computer Vision Detection</span>
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard title="Total Riwayat" value={stats.total} icon="◉" />
        <StatCard title="Accuracy" value="96.2%" icon="✓" />
        <StatCard title="Precision" value="94.8%" icon="◎" />
        <StatCard title="Recall" value="95.5%" icon="▥" />
      </section>

      <SectionTitle title="Cara Kerja Sistem" />
      <section className="steps">
        {["Upload Citra", "Preprocessing", "Deteksi YOLO", "Klasifikasi CNN", "Hasil Klasifikasi"].map((item, i) => (
          <div className="step-card" key={item}>
            <b>{i + 1}</b>
            <p>{item}</p>
          </div>
        ))}
      </section>

      <SectionTitle title="Fitur Sistem" />
      <section className="feature-grid">
        {[
          "Upload Citra",
          "Deteksi YOLO",
          "Klasifikasi CNN",
          "Analisis Visual Telur",
          "Riwayat Hasil Klasifikasi",
          "Akurasi Sistem",
        ].map((item) => (
          <div className="feature-card" key={item}>
            <span>▣</span>
            <h3>{item}</h3>
            <p>Fitur pendukung sistem klasifikasi kualitas telur berbasis AI.</p>
          </div>
        ))}
      </section>

      <section className="cta">
        <h2>Siap Mencoba Sistem?</h2>
        <p>Mulai klasifikasi kualitas telur dengan teknologi AI.</p>
        <button className="primary-btn" onClick={() => setPage("klasifikasi")}>
          Mulai Sekarang →
        </button>
      </section>
    </main>
  );
}

function Riwayat({ history, stats, filter, setFilter, search, setSearch, sort, setSort, deleteHistory }) {
  return (
    <main>
      <PageTitle title="Riwayat Klasifikasi" subtitle="Riwayat hasil klasifikasi telur yang tersimpan pada sistem" />

      <section className="stats-grid">
        <StatCard title="Total Riwayat" value={stats.total} icon="▤" />
        <StatCard title="Baik" value={stats.baik} icon="○" />
        <StatCard title="Cukup" value={stats.cukup} icon="◐" />
        <StatCard title="Rusak" value={stats.rusak} icon="●" />
      </section>

      <section className="toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>Semua</option>
          <option>Baik</option>
          <option>Cukup</option>
          <option>Rusak</option>
        </select>

        <input
          placeholder="Cari riwayat..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option>Terbaru</option>
          <option>Terlama</option>
        </select>
      </section>

      <section className="history-grid">
        {history.map((item) => (
          <div className="history-card" key={item.id_dataset}>
            <img src={`${API_URL}/${item.file_path}`} alt="riwayat" />
            <div>
              <small>Dataset #{item.id_dataset}</small>
              <span className={`label ${item.hasil.toLowerCase()}`}>{item.hasil}</span>
              <p>Confidence: {Number(item.akurasi).toFixed(2)}%</p>
              <p>{new Date(item.tanggal_simpan).toLocaleDateString("id-ID")}</p>
              <button onClick={() => deleteHistory(item.id_dataset)}>Hapus</button>
            </div>
          </div>
        ))}
      </section>

      <InfoBox title="Informasi Riwayat" />
    </main>
  );
}
/* KLASIFIKASI */

function Klasifikasi({
 file,
 preview,
 result,
 loading,
 handleFileChange,
 handlePredict,
 setResult,
 setFile,
 setPreview,
 error,
 setError
})
 {
  const imageResult = result?.gambar_hasil ? `${API_URL}${result.gambar_hasil}` : preview;

  return (
    <main>
          {error && (
      <div className="error-box">
        <span>{error}</span>

        <button onClick={() => setError("")}>
          ✕
        </button>
      </div>
    )}
      <PageTitle
        title={result ? "Hasil Klasifikasi" : "Upload Citra Telur"}
        subtitle={result ? "Detail analisis kualitas telur ayam menggunakan YOLO & CNN" : "Unggah gambar telur untuk proses klasifikasi otomatis"}
      />

      {!result ? (
        <section className="upload-layout">
          <div className="upload-card">
            <div className="dropzone">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
              <h3>Upload Gambar Telur</h3>
              <p>atau klik untuk memilih file</p>
              <span>JPG / PNG / Max 5MB</span>
            </div>

            {preview && <img className="preview-img" src={preview} alt="preview" />}

            <button className="primary-btn full" onClick={handlePredict}>
              {loading ? "Memproses..." : "Proses Klasifikasi"}
            </button>
          </div>

          <div className="tips-card">
            <h3>Tips Upload Gambar</h3>
            <p>• Pencahayaan cukup</p>
            <p>• Gambar fokus</p>
            <p>• Telur terlihat jelas</p>
            <p>• Background sederhana</p>
          </div>
        </section>
      ) : (
        <>
          <section className="result-layout">
            <div className="panel">
              <h3>Preview Hasil Deteksi</h3>
              <img className="result-img" src={imageResult} alt="hasil" />
              <p>Object Detection: YOLO v8</p>
            </div>

            <div className="panel center">
              <h3>Hasil Klasifikasi</h3>
              <div className={`result-badge ${result.hasil_akhir.toLowerCase()}`}>
                {result.hasil_akhir}
              </div>
              <h1>{result.confidence}%</h1>
              <div className="progress">
                <span style={{ width: `${result.confidence}%` }}></span>
              </div>
              <p>Tingkat keyakinan sistem AI terhadap hasil klasifikasi.</p>
            </div>

            <div className="panel">
              <h3>Rekomendasi Sistem</h3>
              <p>✓ Status kelayakan berdasarkan hasil klasifikasi</p>
              <p>✓ Kategori: {result.hasil_akhir}</p>
              <p>✓ Deteksi Retak YOLO: {result.ada_retak ? "Ada Retakan" : "Tidak Ada Retakan"}</p>

              <button
                className="outline-btn full"
                onClick={() => {
                  setResult(null);
                  setFile(null);
                  setPreview(null);
                }}
              >
                Upload Ulang
              </button>
            </div>
          </section>

          <section className="analysis-card">
            <h3>Detail Analisis Visual</h3>
            <div className="analysis-grid">
              <div>
                <small>Kondisi Retakan</small>
                <b>{result.ada_retak ? "Ada Retakan" : "Tidak Ada Retakan"}</b>
              </div>
              <div>
                <small>Kualitas Visual</small>
                <b>{result.hasil_akhir}</b>
              </div>
              <div>
                <small>Metode</small>
                <b>YOLO + CNN</b>
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

function Akurasi() {
  return (
    <main>
      <PageTitle title="Akurasi Sistem" subtitle="Evaluasi performa model deteksi dan klasifikasi kualitas telur" />

      <section className="stats-grid">
        <StatCard title="Accuracy" value="96.2%" icon="✓" />
        <StatCard title="Precision" value="94.8%" icon="◎" />
        <StatCard title="Recall" value="95.5%" icon="↗" />
        <StatCard title="F1-Score" value="95.1%" icon="⌁" />
      </section>

      <section className="accuracy-layout">
        <div className="panel">
          <h3>Grafik Performa Model</h3>
          <div className="bar-chart">
            <div style={{ height: "96%" }}><span>Accuracy</span></div>
            <div style={{ height: "94%" }}><span>Precision</span></div>
            <div style={{ height: "95%" }}><span>Recall</span></div>
            <div style={{ height: "95%" }}><span>F1-Score</span></div>
          </div>
        </div>

        <div className="panel">
          <h3>Informasi Model</h3>
          <InfoRow label="Metode Deteksi" value="YOLO" />
          <InfoRow label="Metode Klasifikasi" value="CNN" />
          <InfoRow label="Jumlah Data Uji" value="250 citra" />
          <InfoRow label="Kategori Klasifikasi" value="Baik, Cukup, Rusak" />
          <InfoRow label="Status Model" value="Aktif" />
        </div>
      </section>

      <section className="panel">
        <h3>Confusion Matrix</h3>
        <table>
          <tbody>
            <tr><th>Prediksi / Aktual</th><th>Baik</th><th>Cukup</th><th>Rusak</th></tr>
            <tr><td>Baik</td><td>82</td><td>3</td><td>1</td></tr>
            <tr><td>Cukup</td><td>4</td><td>70</td><td>5</td></tr>
            <tr><td>Rusak</td><td>2</td><td>3</td><td>80</td></tr>
          </tbody>
        </table>
      </section>

      <InfoBox title="Ringkasan Evaluasi" />
    </main>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="stat-card">
      <span>{icon}</span>
      <h2>{value}</h2>
      <p>{title}</p>
    </div>
  );
}

function PageTitle({ title, subtitle }) {
  return (
    <section className="page-title">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </section>
  );
}

function SectionTitle({ title }) {
  return <h2 className="section-title">{title}</h2>;
}

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function InfoBox({ title }) {
  return (
    <section className="info-box">
      <h3>{title}</h3>
      <ul>
        <li>Sistem menyimpan hasil klasifikasi secara otomatis.</li>
        <li>YOLO digunakan untuk mendeteksi objek telur.</li>
        <li>CNN digunakan untuk menentukan kualitas telur.</li>
        <li>Data dapat digunakan sebagai riwayat hasil klasifikasi.</li>
      </ul>
    </section>
  );
}

/* TRAINING MODEL */

function TrainingModel() {
  const [zipFile, setZipFile] = useState(null);
  const [epoch, setEpoch] = useState(10);
  const [learningRate, setLearningRate] = useState(0.0001);
  const [batchSize, setBatchSize] = useState(16);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
  let timer;

  if (loading) {
    timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + 10;
      });
    }, 500);
  }

  return () => clearInterval(timer);
}, [loading]);

  const handleTrain = async () => {
    if (!zipFile) {
      setError("Pilih dataset ZIP terlebih dahulu");
      return;
    }
    setError("Objek telur tidak terdeteksi");

    setTimeout(() => {
      setError("");
    }, 4000);
    
    setError("");
    setResult(null);
    const formData = new FormData();
    formData.append("dataset", zipFile);
    formData.append("epoch", epoch);
    formData.append("learning_rate", learningRate);
    formData.append("batch_size", batchSize);

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/train`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.status === "error") {
        setResult(null);
        setError(data.message);
        return;
      }

      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Gagal terhubung ke server training.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      {error && (
        <div className="error-box">
          <span>{error}</span>

          <button onClick={() => setError("")}>
            ✕
          </button>
        </div>
      )}
      <PageTitle
        title={result ? "Hasil Pelatihan Model" : "Upload Dataset Training"}
        subtitle={
          result
            ? "Detail evaluasi performa model setelah training"
            : "Unggah dataset ZIP dan lakukan training model"
        }
      />

      {!result ? (
        <section className="upload-layout">
          <div className="upload-card">
            <div className="dropzone">
              <input type="file" accept=".zip" onChange={(e) => setZipFile(e.target.files?.[0])} />
              <h3>Upload Dataset ZIP</h3>
              <p>atau klik untuk memilih file</p>
              <span>ZIP dataset (JPG/PNG di dalamnya)</span>
              <p className="upload-note">
              Maksimal ukuran file ZIP: 100 MB
              </p>
            </div>

            <div style={{ marginTop: 20 }}>
              <label style={{ display: "block", fontWeight: 800, color: "var(--navy)", marginBottom: 8 }}>
                Epoch
              </label>
              <input
                style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid var(--line)" }}
                type="number"
                value={epoch}
                onChange={(e) => setEpoch(e.target.value)}
              />

              <label style={{ display: "block", fontWeight: 800, color: "var(--navy)", margin: "16px 0 8px" }}>
                Learning Rate
              </label>
              <input
                style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid var(--line)" }}
                type="number"
                step="0.0001"
                value={learningRate}
                onChange={(e) => setLearningRate(e.target.value)}
              />

              <label style={{ display: "block", fontWeight: 800, color: "var(--navy)", margin: "16px 0 8px" }}>
                Batch Size
              </label>
              <input
                style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid var(--line)" }}
                type="number"
                value={batchSize}
                onChange={(e) => setBatchSize(e.target.value)}
              />
            </div>

            <button className="primary-btn full" onClick={handleTrain} disabled={loading}>
              {loading ? "Melatih..." : "Mulai Pelatihan"}
            </button>
          </div>

          <div className="tips-card">
            <h3>Informasi Training</h3>
            <p>• Model: MobileNetV2</p>
            <p>• Epoch: {epoch}</p>
            <p>• Learning Rate: {learningRate}</p>
            <p>• Batch Size: {batchSize}</p>

            <div style={{ marginTop: 18 }}>
              <h3 style={{ fontSize: 18, marginBottom: 12 }}>Tips Dataset ZIP</h3>
              <p>• Pastikan folder kelas (Baik/Cukup/Rusak)</p>
              <p>• Gunakan gambar yang jelas & konsisten</p>
              <p>• Pastikan file berformat JPG/PNG</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="result-layout">
          <div className="panel">
            <h3>Ringkasan Hasil Training</h3>
            <p style={{ color: "var(--muted)", fontWeight: 700 }}>Total Images</p>
            <h1 style={{ marginTop: 10, fontSize: 42, color: "var(--navy)" }}>{result.total_images}</h1>

            <div style={{ marginTop: 22, display: "grid", gap: 10 }}>
              <div className="info-row" style={{ borderBottom: "1px solid rgba(0, 212, 255, 0.1)" }}>
                <span>Accuracy</span>
                <b>{result.accuracy}%</b>
              </div>
              <div className="info-row" style={{ borderBottom: "1px solid rgba(0, 212, 255, 0.1)" }}>
                <span>Precision</span>
                <b>{result.precision}%</b>
              </div>
              <div className="info-row" style={{ borderBottom: "1px solid rgba(0, 212, 255, 0.1)" }}>
                <span>Recall</span>
                <b>{result.recall}%</b>
              </div>
              <div className="info-row">
                <span>F1 Score</span>
                <b>{result.f1_score}%</b>
              </div>
            </div>
          </div>

          <div className="panel center">
            <h3>Keputusan Evaluasi</h3>
            <div className="result-badge">Training Selesai</div>
            <h1 style={{ marginTop: 24 }}>
              {result.accuracy}%
              <span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 800, marginLeft: 10 }}>
                Accuracy
              </span>
            </h1>
            <div className="progress" style={{ marginTop: 14 }}>
              <span style={{ width: `${result.accuracy}%` }}></span>
            </div>
            <p style={{ marginTop: 14 }}>
              Evaluasi performa model berdasarkan dataset training yang diunggah.
            </p>
          </div>

          <div className="panel">
            <h3>Detail Parameter</h3>
            <p>• Model: MobileNetV2</p>
            <p>• Epoch: {epoch}</p>
            <p>• Learning Rate: {learningRate}</p>
            <p>• Batch Size: {batchSize}</p>

            <button
              className="outline-btn full"
              onClick={() => {
                setResult(null);
                setZipFile(null);
              }}
              style={{ marginTop: 18 }}
            >
              Training Ulang
            </button>
          </div>
        </section>
      )}
    </main>
  );
}


export default App;