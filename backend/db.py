import mysql.connector

def get_db_connection():
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="eggvision_db"
    )
    return conn


def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS model (
            id_model INT AUTO_INCREMENT PRIMARY KEY,
            nama_model VARCHAR(100),
            versi VARCHAR(20),
            akurasi FLOAT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS gambar (
            id_gambar INT AUTO_INCREMENT PRIMARY KEY,
            file_path VARCHAR(255),
            tanggal_upload DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS klasifikasi (
            id_klasifikasi INT AUTO_INCREMENT PRIMARY KEY,
            id_model INT,
            id_gambar INT,
            hasil VARCHAR(50),
            akurasi FLOAT,
            tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (id_model) REFERENCES model(id_model),
            FOREIGN KEY (id_gambar) REFERENCES gambar(id_gambar)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS dataset (
            id_dataset INT AUTO_INCREMENT PRIMARY KEY,
            id_klasifikasi INT,
            hasil VARCHAR(50),
            akurasi FLOAT,
            tanggal_simpan DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (id_klasifikasi) REFERENCES klasifikasi(id_klasifikasi)
        )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS training_history (
            id_training INT AUTO_INCREMENT PRIMARY KEY,
            nama_model VARCHAR(100),
            total_epoch INT,
            learning_rate FLOAT,
            batch_size INT,
            accuracy FLOAT,
            precision_score FLOAT,
            recall_score FLOAT,
            f1_score FLOAT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    
    
    conn.commit()
    cursor.close()
    conn.close()


def seed_model():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM model")
    total = cursor.fetchone()[0]

    if total == 0:
        cursor.execute("""
            INSERT INTO model (nama_model, versi, akurasi)
            VALUES (%s, %s, %s)
        """, ("YOLO + CNN Hybrid", "1.0", 96.2))

    conn.commit()
    cursor.close()
    conn.close()