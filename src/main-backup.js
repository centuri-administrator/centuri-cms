
import './style.css'

document.querySelector('#app').innerHTML = `
  <header class="navbar">
    <a href="#" class="brand">
      <div class="brand-logo">C</div>
      <div>
        <strong>SD NEGERI TURI 1</strong>
        <span>PANEKAN · MAGETAN</span>
      </div>
    </a>

    <nav class="nav-links">
      <a href="#beranda">Beranda</a>
      <a href="#profil">Profil</a>
      <a href="#program">Program</a>
      <a href="#ekstrakurikuler">Ekstrakurikuler</a>
      <a href="#berita">Berita</a>
      <a href="#galeri">Galeri</a>
    </nav>

    <a href="#kontak" class="nav-button">Hubungi Kami ↗</a>
    <button class="menu-toggle" aria-label="Buka menu">☰</button>
  </header>

  <main>
    <section class="hero" id="beranda">
      <div class="hero-content">
        <span class="eyebrow">✦ SELAMAT DATANG DI SEKOLAH KAMI</span>
        <h1>Mendidik dengan Hati,<br><em>Berkarya untuk Negeri.</em></h1>
        <p>
          Membangun generasi cendekia, terampil, unggul,
          religius, dan inovatif melalui pendidikan yang
          bermakna dan menyenangkan.
        </p>
        <div class="hero-actions">
          <a href="#profil" class="button-primary">Kenali Sekolah Kami ↗</a>
          <a href="#program" class="button-secondary">Jelajahi Program</a>
        </div>
        <div class="hero-note">
          <span class="note-icon">✳</span>
          <span>Tempat bertumbuh, belajar, dan mengukir masa depan.</span>
        </div>
      </div>

      <div class="hero-visual">
        <img
          src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1100&q=85"
          alt="Suasana belajar siswa di sekolah"
        />
        <div class="image-label">
          <span class="label-dot"></span>
          <span>Ruang Tumbuh Generasi Hebat</span>
        </div>
        <div class="floating-card">
          <span class="floating-symbol">✦</span>
          <div>
            <strong>CENTURI</strong>
            <small>Cendekia · Terampil · Unggul</small>
          </div>
        </div>
      </div>
    </section>

    <section class="identity-strip">
      <div><strong>C</strong><span>Cendekia</span></div>
      <div><strong>E</strong><span>Terampil</span></div>
      <div><strong>N</strong><span>Unggul</span></div>
      <div><strong>T</strong><span>Religius</span></div>
      <div><strong>U</strong><span>Inovatif</span></div>
      <div class="identity-caption">NILAI DAN SEMANGAT CENTURI</div>
    </section>

    <section class="section profile-section" id="profil">
      <div class="section-heading">
        <span class="eyebrow">TENTANG SEKOLAH KAMI</span>
        <h2>Setiap Anak Punya Potensi.<br><em>Setiap Potensi Layak Bersinar.</em></h2>
      </div>
      <div class="profile-content">
        <p>
          SD Negeri Turi 1 Panekan berkomitmen menghadirkan
          lingkungan pendidikan yang positif, inspiratif,
          dan berkarakter untuk mendampingi setiap peserta
          didik meraih masa depannya.
        </p>
        <a href="#kontak" class="text-link">Mengenal Sekolah Lebih Dekat ↗</a>
      </div>
    </section>

    <section class="section program-section" id="program">
      <div class="section-top">
        <div>
          <span class="eyebrow">BELAJAR LEBIH DARI SEKADAR DI KELAS</span>
          <h2>Program <em>Sekolah</em></h2>
        </div>
        <p>Ruang untuk tumbuh, bereksplorasi, dan mengembangkan karakter.</p>
      </div>

      <div class="program-grid">
        <article class="program-card">
          <span class="card-number">01</span>
          <span class="card-icon">☀</span>
          <h3>Pembiasaan Keagamaan</h3>
          <p>Membangun karakter religius melalui kebiasaan baik sehari-hari.</p>
        </article>
        <article class="program-card">
          <span class="card-number">02</span>
          <span class="card-icon">⚑</span>
          <h3>Pendidikan Kepramukaan</h3>
          <p>Melatih kemandirian, kedisiplinan, dan jiwa kepemimpinan.</p>
        </article>
        <article class="program-card">
          <span class="card-number">03</span>
          <span class="card-icon">✿</span>
          <h3>Seni dan Kreativitas</h3>
          <p>Memberi ruang bagi imajinasi dan ekspresi peserta didik.</p>
        </article>
        <article class="program-card">
          <span class="card-number">04</span>
          <span class="card-icon">♧</span>
          <h3>Sekolah Peduli Lingkungan</h3>
          <p>Menumbuhkan kepedulian terhadap alam dan lingkungan sekitar.</p>
        </article>
        <article class="program-card">
          <span class="card-number">05</span>
          <span class="card-icon">⌘</span>
          <h3>Media dan Teknologi</h3>
          <p>Mengenalkan pembelajaran kreatif berbasis media dan teknologi.</p>
        </article>
        <article class="program-card">
          <span class="card-number">06</span>
          <span class="card-icon">⌖</span>
          <h3>Outing Class</h3>
          <p>Belajar melalui pengalaman dan eksplorasi di luar kelas.</p>
        </article>
      </div>
    </section>

    <section class="section extracurricular-section" id="ekstrakurikuler">
      <div class="section-top">
        <div>
          <span class="eyebrow">TEMUKAN MINAT DAN BAKATMU</span>
          <h2>Ruang <em>Bereksplorasi</em></h2>
        </div>
        <p>Beragam kegiatan untuk mengembangkan potensi setiap peserta didik.</p>
      </div>
      <div class="activity-list">
        <div>01 <strong>Pramuka</strong><span>Karakter & Kepemimpinan ↗</span></div>
        <div>02 <strong>Drumband</strong><span>Musik & Kekompakan ↗</span></div>
        <div>03 <strong>Catur</strong><span>Strategi & Konsentrasi ↗</span></div>
        <div>04 <strong>Bola Voli</strong><span>Olahraga & Kerja Sama ↗</span></div>
        <div>05 <strong>Seni Tari</strong><span>Gerak & Budaya ↗</span></div>
        <div>06 <strong>Kriya</strong><span>Keterampilan & Kreativitas ↗</span></div>
        <div>07 <strong>Keagamaan</strong><span>Spiritual & Karakter ↗</span></div>
        <div>08 <strong>Les Baca Tulis</strong><span>Literasi ↗</span></div>
        <div>09 <strong>Les Matematika</strong><span>Numerasi ↗</span></div>
      </div>
    </section>

    <section class="news-section section" id="berita">
      <div class="section-top">
        <div>
          <span class="eyebrow">CERITA DAN INFORMASI SEKOLAH</span>
          <h2>Kabar <em>CENTURI</em></h2>
        </div>
        <p>Dokumentasi kegiatan dan cerita perkembangan sekolah.</p>
      </div>
      <div class="news-placeholder">
        <span>✳</span>
        <h3>Setiap kegiatan punya cerita.</h3>
        <p>Berita dan artikel sekolah akan ditampilkan di sini.</p>
      </div>
    </section>

    <section class="gallery-section section" id="galeri">
      <div class="gallery-callout">
        <span class="eyebrow">MOMEN YANG BERARTI</span>
        <h2>Belajar, Bertumbuh,<br><em>Menciptakan Kenangan.</em></h2>
        <p>Galeri kegiatan SD Negeri Turi 1 Panekan.</p>
        <a href="#kontak" class="button-primary">Jelajahi Cerita Kami ↗</a>
      </div>
      <div class="gallery-image">
        <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=85" alt="Kegiatan belajar di kelas"/>
      </div>
    </section>
  </main>

  <footer id="kontak">
    <div class="footer-main">
      <div>
        <div class="brand footer-brand">
          <div class="brand-logo">C</div>
          <div><strong>SD NEGERI TURI 1</strong><span>PANEKAN · MAGETAN</span></div>
        </div>
        <p>Cendekia, Terampil, Unggul, Religius, Inovatif.</p>
      </div>
      <div class="footer-contact">
        <strong>Hubungi Sekolah</strong>
        <p>SD Negeri Turi 1 Panekan<br>Magetan, Jawa Timur</p>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 SD Negeri Turi 1 Panekan</span>
      <span>Dirancang dengan semangat CENTURI ✳</span>
    </div>
  </footer>
`

const menuToggle = document.querySelector('.menu-toggle')
const navLinks = document.querySelector('.nav-links')

menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('nav-open')
})

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('nav-open'))
})
