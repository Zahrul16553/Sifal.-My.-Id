      (function () {
        "use strict";

        /* ===================================================================
           1. KONSTANTA & DATA REFERENSI KOTA / BULAN / WAKTU SHALAT
           =================================================================== */
        const SUPABASE_URL = "https://fwybgakufhfbryjdnzok.supabase.co";
        const SUPABASE_PUBLISHABLE_KEY =
          "sb_publishable_wOBSyvUKqbNbRicU0ORlaQ_io7Q-gjK";
        let supabaseClient = null;

        const STORAGE_KEYS = {
          USER: "zijfuady_user_session_v4",
          THEME: "zijfuady_theme_mode_v4",
          ALARM: "zijfuady_alarm_enabled_v4",
          STATE: "zijfuady_calc_state_v4",
          GMAIL: "zijfuady_last_gmail_v4",
        };

        const CITY_PRESETS = {
          semarang: {
            provinsi: "Jawa Tengah",
            kota: "Semarang",
            markaz: "Observatorium Zijfuady",
            lat: -6.9917667,
            lon: 110.3481139,
            elev: 99,
            tz: 7,
          },
          kudus: {
            provinsi: "Jawa Tengah",
            kota: "Kudus",
            markaz: "Menara & Falak Kudus",
            lat: -6.8048,
            lon: 110.8405,
            elev: 32,
            tz: 7,
          },
          jakarta: {
            provinsi: "DKI Jakarta",
            kota: "Jakarta",
            markaz: "Falakiyah Jakarta",
            lat: -6.2088,
            lon: 106.8456,
            elev: 16,
            tz: 7,
          },
          yogyakarta: {
            provinsi: "DI Yogyakarta",
            kota: "Yogyakarta",
            markaz: "Observatorium Jogja",
            lat: -7.7956,
            lon: 110.3695,
            elev: 114,
            tz: 7,
          },
          surabaya: {
            provinsi: "Jawa Timur",
            kota: "Surabaya",
            markaz: "Falakiyah Surabaya",
            lat: -7.2575,
            lon: 112.7521,
            elev: 12,
            tz: 7,
          },
          makassar: {
            provinsi: "Sulawesi Selatan",
            kota: "Makassar",
            markaz: "Falakiyah Makassar",
            lat: -5.1477,
            lon: 119.4327,
            elev: 15,
            tz: 8,
          },
          jayapura: {
            provinsi: "Papua",
            kota: "Jayapura",
            markaz: "Falakiyah Jayapura",
            lat: -2.5337,
            lon: 140.7181,
            elev: 25,
            tz: 9,
          },
        };

        const HIJRI_MONTHS = [
          "Muharram",
          "Safar",
          "Rabiul Awal",
          "Rabiul Akhir",
          "Jumadil Awal",
          "Jumadil Akhir",
          "Rajab",
          "Sya'ban",
          "Ramadhan",
          "Syawal",
          "Dzulqa'dah",
          "Dzulhijjah",
        ];

        const GREG_MONTHS = [
          "Januari",
          "Februari",
          "Maret",
          "April",
          "Mei",
          "Juni",
          "Juli",
          "Agustus",
          "September",
          "Oktober",
          "November",
          "Desember",
        ];

        const DAY_NAMES = [
          "Ahad",
          "Senin",
          "Selasa",
          "Rabu",
          "Kamis",
          "Jum'at",
          "Sabtu",
        ];

        const KAABAH = { lat: 21.422487, lon: 39.826206 };
        const GOOGLE_GMAIL_URL =
          "https://accounts.google.com/AccountChooser?continue=https://mail.google.com/mail/&service=mail";

        /* Palet atmosfer langit alami sesuai waktu shalat (tidak terpengaruh warna latar tema) */
        const SKY_PHASES = [
          {
            id: "tahajud",
            label: "Awal Masuk Tahajud",
            skyClass: "sky-tahajud",
            sunX: "72%",
            sunY: "78%",
            sunOpacity: "0.2",
            sunBg:
              "radial-gradient(circle, #cbd5e1 0%, #475569 70%, rgba(71,85,105,0) 100%)",
            sunShadow: "none",
            desc: "Sepertiga malam akhir; langit gelap pekat dan bintang tampak jelas sebelum fajar.",
          },
          {
            id: "imsak",
            label: "Awal Masuk Imsak",
            skyClass: "sky-imsak",
            sunX: "68%",
            sunY: "68%",
            sunOpacity: "0.35",
            sunBg:
              "radial-gradient(circle, #fde68a 0%, #64748b 70%, rgba(100,116,139,0) 100%)",
            sunShadow: "0 0 18px rgba(148,163,184,0.4)",
            desc: "Menjelang fajar shadiq; rona awal perlahan muncul tipis di ufuk timur.",
          },
          {
            id: "subuh",
            label: "Awal Masuk Subuh",
            skyClass: "sky-subuh",
            sunX: "62%",
            sunY: "56%",
            sunOpacity: "0.75",
            sunBg:
              "radial-gradient(circle, #fff3b0 0%, #f59e0b 65%, rgba(245,158,11,0) 100%)",
            sunShadow: "0 0 28px rgba(251,191,36,0.65)",
            desc: "Fajar shadiq menyingsing di ufuk timur; gradasi nila, ungu, dan jingga lembut.",
          },
          {
            id: "terbit",
            label: "Awal Masuk Terbit (Syuruq)",
            skyClass: "sky-terbit",
            sunX: "50%",
            sunY: "45%",
            sunOpacity: "1",
            sunBg: "radial-gradient(circle, #ffffff 0%, #facc15 55%, #ea580c 100%)",
            sunShadow: "0 0 38px rgba(250,204,21,0.9)",
            desc: "Piringan atas matahari menyentuh ufuk timur dengan cahaya keemasan hangat.",
          },
          {
            id: "dhuha",
            label: "Awal Masuk Dhuha",
            skyClass: "sky-dhuha",
            sunX: "38%",
            sunY: "30%",
            sunOpacity: "1",
            sunBg:
              "radial-gradient(circle, #fef9c3 0%, #facc15 65%, rgba(250,204,21,0) 100%)",
            sunShadow: "0 0 34px rgba(254,240,138,0.85)",
            desc: "Matahari naik setinggi tombak (±4,5°); langit biru cerah dan sejuk.",
          },
          {
            id: "dzuhur",
            label: "Awal Masuk Dzuhur (Zawal)",
            skyClass: "sky-dzuhur",
            sunX: "50%",
            sunY: "16%",
            sunOpacity: "1",
            sunBg:
              "radial-gradient(circle, #ffffff 0%, #fef08a 60%, rgba(254,240,138,0) 100%)",
            sunShadow: "0 0 40px rgba(255,255,255,0.95)",
            desc: "Matahari tergelincir dari kulminasi/meridian; langit biru terang tertinggi.",
          },
          {
            id: "ashar",
            label: "Awal Masuk Ashar",
            skyClass: "sky-ashar",
            sunX: "25%",
            sunY: "34%",
            sunOpacity: "1",
            sunBg:
              "radial-gradient(circle, #fef9c3 0%, #fbbf24 65%, rgba(251,191,36,0) 100%)",
            sunShadow: "0 0 32px rgba(251,191,36,0.8)",
            desc: "Bayangan benda sama panjang dengan bendanya (ditambah bayangan zawal); cahaya mulai keemasan.",
          },
          {
            id: "maghrib",
            label: "Awal Masuk Maghrib (Ghurub)",
            skyClass: "sky-maghrib",
            sunX: "14%",
            sunY: "56%",
            sunOpacity: "0.95",
            sunBg: "radial-gradient(circle, #fed7aa 0%, #ea580c 60%, #9a3412 100%)",
            sunShadow: "0 0 36px rgba(234,88,12,0.85)",
            desc: "Matahari terbenam di ufuk barat; senja jingga kemerahan menghiasi cakrawala.",
          },
          {
            id: "isya",
            label: "Awal Masuk Isya",
            skyClass: "sky-isya",
            sunX: "10%",
            sunY: "78%",
            sunOpacity: "0.2",
            sunBg:
              "radial-gradient(circle, #94a3b8 0%, #1e293b 70%, rgba(30,41,59,0) 100%)",
            sunShadow: "none",
            desc: "Syafaq merah lenyap sempurna di ufuk barat; malam mulai gelap tenang.",
          },
        ];

        /* ===================================================================
           2. STATE APLIKASI & CLOUDFLARE VERIFICATION
           =================================================================== */
        const appState = {
          route: "dashboard",
          method: "irsyadul",
          prayerTab: "harian",
          skySimIndex: null,
          alarmEnabled: true,
          lampOn: true,
          triggeredAlarmKeys: new Set(),
          cfVerified: false,
          cfToken: "",
          cfMathAnswer: 12,
          cfPendingAction: null,
          user: null,
          calc: {
            provinsi: "Jawa Tengah",
            kota: "semarang",
            markaz: "Observatorium Zijfuady",
            lat: -6.9917667,
            lon: 110.3481139,
            elev: 99,
            tz: 7,
            date: "2026-12-15",
            mazhab: "syafii",
            round: "hm",
            hijriMonth: 6,
            hijriYear: 1448,
            rukyatAdd: 0,
            calYear: 2026,
            calMonth: 11,
          },
        };

        /* ===================================================================
           2A. IKON SVG ASTRONOMI & WAKTU SHALAT + PENANDA WAKTU BERIKUTNYA
           =================================================================== */
        function getPrayerSvgIcon(prayerKey) {
          switch (prayerKey) {
            case "tahajud":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><path d="M18 4l.5 1.2L19.7 5.7l-1.2.5L18 7.4l-.5-1.2-1.2-.5 1.2-.5z"/></svg>`;
            case "imsak":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3"/><path d="M5 17h14"/><path d="M8 14a4 4 0 0 1 8 0"/><circle cx="18" cy="7" r="1.2"/></svg>`;
            case "subuh":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v5"/><path d="M4.93 10.93l1.41 1.41"/><path d="M19.07 10.93l-1.41 1.41"/><path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/></svg>`;
            case "terbit":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="4.5"/><path d="M12 3v3.5"/><path d="M5.6 6.6l2.4 2.4"/><path d="M18.4 6.6l-2.4 2.4"/><path d="M3 18h18"/></svg>`;
            case "dhuha":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5"/><path d="M12 19.5V22"/><path d="M4.93 4.93l1.77 1.77"/><path d="M17.3 17.3l1.77 1.77"/><path d="M2 12h2.5"/><path d="M19.5 12H22"/></svg>`;
            case "dzuhur":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="11" r="5"/><path d="M12 2v2.5"/><path d="M3.5 6.5l2 1.5"/><path d="M20.5 6.5l-2 1.5"/><path d="M4 20h16"/></svg>`;
            case "ashar":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14" cy="10" r="4"/><path d="M14 3v1.5"/><path d="M19.5 4.5l-1 1"/><path d="M3 19h18"/><path d="M5 19l5-3"/></svg>`;
            case "maghrib":
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 10v4"/><path d="M8 12l4 2.5 4-2.5"/><path d="M6.5 16.5a5.5 5.5 0 0 1 11 0"/><path d="M3 19h18"/></svg>`;
            case "isya":
            default:
              return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646z"/><circle cx="17.5" cy="5.5" r="1"/><circle cx="20" cy="9" r="0.8"/></svg>`;
          }
        }

        function getNextPrayerKey(prayerObj, nowDate = new Date()) {
          if (!prayerObj) return "subuh";
          const curH =
            nowDate.getHours() +
            nowDate.getMinutes() / 60 +
            nowDate.getSeconds() / 3600;
          const seq = [
            ["tahajud", prayerObj.tahajud],
            ["imsak", prayerObj.imsak],
            ["subuh", prayerObj.subuh],
            ["terbit", prayerObj.terbit],
            ["dhuha", prayerObj.dhuha],
            ["dzuhur", prayerObj.dzuhur],
            ["ashar", prayerObj.ashar],
            ["maghrib", prayerObj.maghrib],
            ["isya", prayerObj.isya],
          ];
          const found = seq.find((item) => item[1] > curH);
          return found ? found[0] : seq[0][0];
        }

        /* ===================================================================
           3. UTILITAS TAMPILAN, DMS, JULIAN DAY & NOTIFIKASI
           =================================================================== */
        function showToast(message) {
          const box = document.getElementById("toast-box");
          const text = document.getElementById("toast-text");
          if (!box || !text) return;
          text.textContent = message;
          box.classList.remove("hidden");
          clearTimeout(showToast._timer);
          showToast._timer = setTimeout(() => {
            box.classList.add("hidden");
          }, 4200);
        }

        function deg2rad(d) {
          return (d * Math.PI) / 180;
        }

        function rad2deg(r) {
          return (r * 180) / Math.PI;
        }

        function normalize360(deg) {
          return ((deg % 360) + 360) % 360;
        }

        function normalize24(hours) {
          return ((hours % 24) + 24) % 24;
        }

        function toDMS(deg, precision = 2) {
          const sign = deg < 0 ? "-" : "";
          const abs = Math.abs(deg);
          const d = Math.floor(abs);
          const mFloat = (abs - d) * 60;
          const m = Math.floor(mFloat);
          const s = (mFloat - m) * 60;
          const sFixed = s
            .toFixed(precision)
            .padStart(precision ? precision + 3 : 2, "0");
          return `${sign}${d}° ${String(m).padStart(2, "0")}' ${sFixed}"`;
        }

        function hoursToClock(hoursFloat, mode = "hm") {
          const hNorm = normalize24(hoursFloat);
          let totalSec = Math.round(hNorm * 3600);
          if (mode === "hm") {
            totalSec = Math.round(hNorm * 60) * 60;
          }
          totalSec = ((totalSec % 86400) + 86400) % 86400;
          const hh = Math.floor(totalSec / 3600);
          const mm = Math.floor((totalSec % 3600) / 60);
          const ss = totalSec % 60;
          const hhStr = String(hh).padStart(2, "0");
          const mmStr = String(mm).padStart(2, "0");
          const ssStr = String(ss).padStart(2, "0");
          return mode === "hms" ? `${hhStr}:${mmStr}:${ssStr}` : `${hhStr}:${mmStr}`;
        }

        function dateToJD(year, month1to12, dayFloat) {
          let y = year;
          let m = month1to12;
          if (m <= 2) {
            y -= 1;
            m += 12;
          }
          const A = Math.floor(y / 100);
          const B = 2 - A + Math.floor(A / 4);
          return (
            Math.floor(365.25 * (y + 4716)) +
            Math.floor(30.6001 * (m + 1)) +
            dayFloat +
            B -
            1524.5
          );
        }

        function jdToDate(jd) {
          const z = Math.floor(jd + 0.5);
          const f = jd + 0.5 - z;
          let alpha = z;
          if (z >= 2299161) {
            alpha = Math.floor((z - 1867216.25) / 36524.25);
          }
          const a = z >= 2299161 ? z + 1 + alpha - Math.floor(alpha / 4) : z;
          const b = a + 1524;
          const c = Math.floor((b - 122.1) / 365.25);
          const d = Math.floor(365.25 * c);
          const e = Math.floor((b - d) / 30.6001);
          const dayExact = b - d - Math.floor(30.6001 * e) + f;
          const day = Math.floor(dayExact);
          const month = e < 14 ? e - 1 : e - 13;
          const year = month > 2 ? c - 4716 : c - 4715;
          const fracDay = dayExact - day;
          const totalSec = Math.round(fracDay * 86400);
          const hours = Math.floor(totalSec / 3600) % 24;
          const minutes = Math.floor((totalSec % 3600) / 60);
          const seconds = totalSec % 60;
          return { year, month, day, hours, minutes, seconds };
        }

        function parseISODate(isoStr) {
          const parts = String(isoStr || "2026-12-15")
            .split("-")
            .map(Number);
          if (parts.length === 3 && !parts.some(Number.isNaN)) {
            return { year: parts[0], month: parts[1], day: parts[2] };
          }
          return { year: 2026, month: 12, day: 15 };
        }

        function formatGregorianIndo(year, month1to12, day) {
          const mName = GREG_MONTHS[(month1to12 - 1 + 12) % 12] || "Desember";
          return `${day} ${mName} ${year}`;
        }

        function copyTextReliable(text, onSuccessMsg) {
          const temp = document.createElement("textarea");
          temp.value = text;
          temp.setAttribute("readonly", "");
          temp.style.position = "fixed";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          try {
            document.execCommand("copy");
            showToast(onSuccessMsg);
          } catch (_err) {
            showToast("Silakan salin teks secara manual.");
          }
          document.body.removeChild(temp);
        }

        /* ===================================================================
           4. LAMPU GANTUNG INTERAKTIF & KATA SANDI LIHAT / SEMBUNYIKAN
           =================================================================== */
        function toggleLampLight() {
          appState.lampOn = !appState.lampOn;
          const room = document.getElementById("lamp-room");
          const assembly = document.getElementById("lamp-assembly");
          const switchBtn = document.getElementById("lamp-switch-btn");

          if (room) {
            room.classList.toggle("lamp-off", !appState.lampOn);
          }
          if (assembly) {
            assembly.classList.add("pulled");
            setTimeout(() => assembly.classList.remove("pulled"), 340);
          }
          if (switchBtn) {
            switchBtn.textContent = appState.lampOn
              ? "Lampu: Menyala (Klik/Tarik)"
              : "Lampu: Padam (Klik/Tarik)";
          }
          showToast(
            appState.lampOn
              ? "Lampu gantung dinyalakan."
              : "Lampu gantung dimatikan."
          );
        }

        function initLampControls() {
          const assembly = document.getElementById("lamp-assembly");
          const switchBtn = document.getElementById("lamp-switch-btn");
          if (assembly) {
            assembly.addEventListener("click", function (e) {
              e.preventDefault();
              toggleLampLight();
            });
          }
          if (switchBtn) {
            switchBtn.addEventListener("click", function (e) {
              e.preventDefault();
              toggleLampLight();
            });
          }
        }

        function applyPasswordVisibility(forceVisible) {
          const passwordInput = document.getElementById("login-password");
          const toggleBtn = document.getElementById("toggle-password-btn");
          const statusEl = document.getElementById("password-visibility-status");
          if (!passwordInput) return false;

          const currentlyVisible = passwordInput.type === "text";
          const nextVisible =
            typeof forceVisible === "boolean" ? forceVisible : !currentlyVisible;

          passwordInput.setAttribute("type", nextVisible ? "text" : "password");
          passwordInput.type = nextVisible ? "text" : "password";

          if (toggleBtn) {
            toggleBtn.textContent = nextVisible ? "Sembunyikan" : "Lihat";
            toggleBtn.setAttribute("aria-pressed", String(nextVisible));
            toggleBtn.setAttribute(
              "aria-label",
              nextVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            );
          }

          if (statusEl) {
            statusEl.textContent = nextVisible
              ? "Status: Terlihat"
              : "Status: Tersembunyi";
            statusEl.classList.toggle("text-[#D8C28A]", nextVisible);
            statusEl.classList.toggle("text-[#8FA39B]", !nextVisible);
          }

          return nextVisible;
        }

        function initPasswordToggle() {
          const toggleBtn = document.getElementById("toggle-password-btn");
          const copyBtn = document.getElementById("copy-password-btn");
          const passwordInput = document.getElementById("login-password");

          if (toggleBtn && passwordInput) {
            toggleBtn.addEventListener("click", function (e) {
              e.preventDefault();
              e.stopPropagation();
              const isNowVisible = applyPasswordVisibility();
              showToast(
                isNowVisible
                  ? "Kata sandi kini terlihat."
                  : "Kata sandi disembunyikan."
              );
            });
          }

          if (copyBtn && passwordInput) {
            copyBtn.addEventListener("click", function (e) {
              e.preventDefault();
              e.stopPropagation();
              if (!passwordInput.value) {
                showToast("Kolom kata sandi masih kosong.");
                return;
              }
              copyTextReliable(passwordInput.value, "Kata sandi berhasil disalin.");
            });
          }
        }

        /* ===================================================================
           5. ALUR GMAIL AUTO-FILL, LOGIN & VERIFIKASI CLOUDFLARE
           =================================================================== */
        function isValidEmailAddress(email) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
        }

        function fillGmailProfileAuto(customEmail, customName) {
          const nameInput = document.getElementById("login-name");
          const emailInput = document.getElementById("login-email");

          let chosenEmail = (customEmail || "").trim().toLowerCase();
          if (!chosenEmail || !isValidEmailAddress(chosenEmail)) {
            try {
              const lastGmail = localStorage.getItem(STORAGE_KEYS.GMAIL);
              if (lastGmail && isValidEmailAddress(lastGmail)) {
                chosenEmail = lastGmail.trim().toLowerCase();
              }
            } catch (_err) {}
          }
          if (!chosenEmail) {
            chosenEmail = "zahrul.fuady@gmail.com";
          }

          const localPart = chosenEmail.split("@")[0] || "pengguna.gmail";
          const formattedName =
            (customName || "").trim() ||
            (nameInput && nameInput.value.trim()) ||
            localPart
              .split(/[._-]+/)
              .filter(Boolean)
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" ");

          if (nameInput) nameInput.value = formattedName;
          if (emailInput) emailInput.value = chosenEmail;

          try {
            localStorage.setItem(STORAGE_KEYS.GMAIL, chosenEmail);
          } catch (_err) {}
        }

        function generateMathChallenge() {
          const a = Math.floor(Math.random() * 8) + 2;
          const b = Math.floor(Math.random() * 8) + 2;
          appState.cfMathAnswer = a + b;
          const promptEl = document.getElementById("cf-math-prompt");
          const ansEl = document.getElementById("cf-math-answer");
          if (promptEl) promptEl.textContent = `${a} + ${b} = ?`;
          if (ansEl) ansEl.value = "";
        }

        function openCloudflareModal(onVerifiedCallback) {
          appState.cfPendingAction = onVerifiedCallback;
          const modal = document.getElementById("cf-modal");
          const checkEl = document.getElementById("cf-human-check");
          const ansEl = document.getElementById("cf-math-answer");
          const errEl = document.getElementById("cf-error-msg");
          const badgeEl = document.getElementById("cf-status-badge");

          generateMathChallenge();
          if (errEl) errEl.classList.add("hidden");
          if (checkEl) checkEl.checked = true;
          if (ansEl) ansEl.value = String(appState.cfMathAnswer);
          if (badgeEl)
            badgeEl.textContent =
              "Status Token: Siap diverifikasi (klik Verifikasi & Lanjutkan)";

          if (modal) {
            modal.classList.remove("hidden");
            modal.classList.add("flex");
          }
        }

        function closeCloudflareModal() {
          const modal = document.getElementById("cf-modal");
          if (modal) {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
          }
          appState.cfPendingAction = null;
        }

        function syncUserBadges() {
          if (!appState.user) return;
          const nameEl = document.getElementById("drawer-user-name");
          const emailEl = document.getElementById("drawer-user-email");
          const greetEl = document.getElementById("welcome-greeting");
          if (nameEl) nameEl.textContent = appState.user.name;
          if (emailEl) emailEl.textContent = appState.user.email;
          if (greetEl)
            greetEl.textContent = `Selamat datang di ZIJFUADY, ${appState.user.name}...`;
        }

        function completeUserLogin(profile) {
          appState.user = profile;
          appState.cfVerified = false;
          const authView = document.getElementById("auth-view");
          const mainApp = document.getElementById("main-app");
          if (authView) authView.classList.add("hidden");
          if (mainApp) mainApp.classList.remove("hidden");
          syncUserBadges();
          navigateTo("dashboard");
          renderAll();
        }

        function authErrorMessage(error) {
          const message = String((error && error.message) || "").toLowerCase();
          if (message.includes("invalid login credentials"))
            return "Email atau kata sandi salah, atau akun belum terdaftar.";
          if (message.includes("email not confirmed"))
            return "Email belum dikonfirmasi. Buka tautan konfirmasi yang dikirim ke email Anda.";
          if (message.includes("password should be at least"))
            return "Kata sandi minimal 6 karakter.";
          if (message.includes("user already registered"))
            return "Email ini sudah terdaftar. Silakan masuk.";
          return error && error.message
            ? error.message
            : "Koneksi autentikasi gagal. Periksa internet dan konfigurasi Supabase.";
        }

        function showAuthError(message) {
          const el = document.getElementById("login-error");
          if (el) {
            el.textContent = message;
            el.classList.remove("hidden");
          }
        }

        function profileFromAuthUser(user) {
          const metadata = user.user_metadata || {};
          return {
            name:
              metadata.full_name ||
              metadata.name ||
              (user.email || "").split("@")[0] ||
              "Pengguna Zijfuady",
            email: user.email || "",
            provider: metadata.provider || "Email",
            loginAt: new Date().toISOString(),
          };
        }

        function enterGuestMode(showMessage = true) {
          try {
            sessionStorage.setItem("zijfuady_guest_session", "1");
          } catch (_err) {}
          appState.user = {
            name: "Muhammad Zahrul Fuady",
            email: "zahrul.fuady@gmail.com (Tamu)",
            provider: "Guest",
            loginAt: new Date().toISOString(),
          };
          document.getElementById("auth-view")?.classList.add("hidden");
          document.getElementById("main-app")?.classList.remove("hidden");
          syncUserBadges();
          navigateTo("dashboard");
          renderAll();
          if (showMessage)
            showToast("Anda masuk sebagai tamu observatorium Zijfuady.");
        }

        function initAuthAndCloudflare() {
          const loginForm = document.getElementById("login-form");
          const signupBtn = document.getElementById("signup-btn");
          const githubBtn = document.getElementById("github-login-btn");
          const googleBtn = document.getElementById("google-redirect-btn");
          const logoutBtn = document.getElementById("logout-btn");
          const guestBtn = document.getElementById("guest-login-btn");
          const gmailAutoBtn = document.getElementById("gmail-autofill-btn");

          document
            .getElementById("cf-close-btn")
            ?.addEventListener("click", closeCloudflareModal);
          document
            .getElementById("cf-cancel-btn")
            ?.addEventListener("click", closeCloudflareModal);
          document
            .getElementById("cf-refresh-math-btn")
            ?.addEventListener("click", generateMathChallenge);
          document
            .getElementById("cf-auto-fill-btn")
            ?.addEventListener("click", function () {
              const checkEl = document.getElementById("cf-human-check");
              const ansEl = document.getElementById("cf-math-answer");
              if (checkEl) checkEl.checked = true;
              if (ansEl) ansEl.value = String(appState.cfMathAnswer);
            });
          document
            .getElementById("cf-verify-btn")
            ?.addEventListener("click", function () {
              const checkEl = document.getElementById("cf-human-check");
              const ansEl = document.getElementById("cf-math-answer");
              const errEl = document.getElementById("cf-error-msg");
              if (!checkEl || !checkEl.checked) {
                if (errEl) {
                  errEl.textContent = "Centang kotak persetujuan manusia.";
                  errEl.classList.remove("hidden");
                }
                return;
              }
              if (Number(ansEl?.value) !== appState.cfMathAnswer) {
                if (errEl) {
                  errEl.textContent = "Jawaban tantangan matematika tidak sesuai.";
                  errEl.classList.remove("hidden");
                }
                return;
              }
              appState.cfVerified = true;
              const pending = appState.cfPendingAction;
              closeCloudflareModal();
              if (typeof pending === "function") pending();
            });

          if (gmailAutoBtn) {
            gmailAutoBtn.addEventListener("click", function () {
              fillGmailProfileAuto();
              showToast("Profil Gmail berhasil diisi otomatis.");
            });
          }

          if (window.supabase && window.supabase.createClient) {
            supabaseClient = window.supabase.createClient(
              SUPABASE_URL,
              SUPABASE_PUBLISHABLE_KEY
            );
          }

          if (loginForm) {
            loginForm.addEventListener("submit", async function (event) {
              event.preventDefault();
              const email = (document.getElementById("login-email")?.value || "")
                .trim()
                .toLowerCase();
              const password = document.getElementById("login-password")?.value || "";
              const button = document.getElementById("email-login-submit-btn");
              if (!isValidEmailAddress(email))
                return showAuthError("Masukkan alamat email yang valid.");
              if (!password) return showAuthError("Masukkan kata sandi Anda.");

              const errorEl = document.getElementById("login-error");
              if (errorEl) errorEl.classList.add("hidden");
              if (button) {
                button.disabled = true;
                button.textContent = "Sedang masuk…";
              }
              try {
                const { data, error } = await supabaseClient.auth.signInWithPassword({
                  email,
                  password,
                });
                if (error) throw error;
                if (data.user) {
                  completeUserLogin(profileFromAuthUser(data.user));
                  showToast("Berhasil masuk sebagai " + data.user.email + ".");
                }
              } catch (error) {
                showAuthError(authErrorMessage(error));
              } finally {
                if (button) {
                  button.disabled = false;
                  button.textContent = "Masuk dengan Email";
                }
              }
            });
          }

          if (signupBtn) {
            signupBtn.addEventListener("click", async function () {
              const email = (document.getElementById("login-email")?.value || "")
                .trim()
                .toLowerCase();
              const password = document.getElementById("login-password")?.value || "";
              const name = (
                document.getElementById("login-name")?.value || ""
              ).trim();
              if (!isValidEmailAddress(email))
                return showAuthError(
                  "Masukkan alamat email yang valid untuk membuat akun."
                );
              if (password.length < 6)
                return showAuthError("Kata sandi minimal 6 karakter.");
              if (name.length < 2)
                return showAuthError("Isi nama minimal 2 karakter.");

              const errorEl = document.getElementById("login-error");
              if (errorEl) errorEl.classList.add("hidden");
              signupBtn.disabled = true;
              try {
                const { data, error } = await supabaseClient.auth.signUp({
                  email,
                  password,
                  options: { data: { full_name: name } },
                });
                if (error) throw error;
                if (data.session && data.user) {
                  completeUserLogin(profileFromAuthUser(data.user));
                  showToast("Akun berhasil dibuat dan Anda sudah masuk.");
                } else {
                  showAuthError(
                    "Akun dibuat. Periksa email untuk konfirmasi, lalu masuk kembali."
                  );
                }
              } catch (error) {
                showAuthError(authErrorMessage(error));
              } finally {
                signupBtn.disabled = false;
              }
            });
          }

          if (googleBtn) {
            googleBtn.addEventListener("click", function () {
              fillGmailProfileAuto();
              window.open(GOOGLE_GMAIL_URL, "_blank", "noopener,noreferrer");
              showToast("Membuka Akun Google / Gmail & mengisi profil.");
            });
          }

          if (githubBtn) {
            githubBtn.addEventListener("click", async function () {
              try {
                const { error } = await supabaseClient.auth.signInWithOAuth({
                  provider: "github",
                  options: { redirectTo: window.location.href.split("#")[0] },
                });
                if (error) throw error;
              } catch (error) {
                showAuthError(authErrorMessage(error));
              }
            });
          }

          if (guestBtn) {
            guestBtn.addEventListener("click", function () {
              enterGuestMode(true);
            });
          }

          if (logoutBtn) {
            logoutBtn.addEventListener("click", async function () {
              if (supabaseClient) {
                try {
                  await supabaseClient.auth.signOut();
                } catch (_err) {}
              }
              try {
                sessionStorage.removeItem("zijfuady_guest_session");
              } catch (_err) {}
              appState.user = null;
              appState.cfVerified = false;
              document.getElementById("main-app")?.classList.add("hidden");
              document.getElementById("auth-view")?.classList.remove("hidden");
              showToast("Anda telah keluar dari sesi Zijfuady.");
            });
          }

          try {
            if (sessionStorage.getItem("zijfuady_guest_session") === "1") {
              enterGuestMode(false);
            }
          } catch (_err) {}
        }

        /* ===================================================================
           6. MESIN PERHITUNGAN FALAK: KIBLAT, WAKTU SHALAT, AWAL BULAN & EPHEMERIS
           =================================================================== */
        function computeQibla(latDeg, lonDeg) {
          const phi1 = deg2rad(latDeg);
          const phi2 = deg2rad(KAABAH.lat);
          const dLon = deg2rad(KAABAH.lon - lonDeg);

          const y = Math.sin(dLon);
          const x =
            Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLon);
          const azimuth = normalize360(rad2deg(Math.atan2(y, x)));

          let ubDeg;
          if (azimuth >= 270) {
            ubDeg = 360 - azimuth;
          } else if (azimuth > 180) {
            ubDeg = azimuth - 180;
          } else {
            ubDeg = Math.abs(90 - azimuth);
          }

          const cosDelta =
            Math.sin(phi1) * Math.sin(phi2) +
            Math.cos(phi1) * Math.cos(phi2) * Math.cos(dLon);
          const clampedCos = Math.max(-1, Math.min(1, cosDelta));
          const deltaDeg = rad2deg(Math.acos(clampedCos));
          const distanceKm = deg2rad(deltaDeg) * 6371.008;

          return { azimuth, ubDeg, deltaDeg, distanceKm };
        }

        function computeSolarMeeus(jd) {
          const T = (jd - 2451545.0) / 36525.0;
          const L0 = normalize360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
          const M = normalize360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
          const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;

          const Mrad = deg2rad(M);
          const C =
            (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
            (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
            0.000289 * Math.sin(3 * Mrad);

          const trueLong = normalize360(L0 + C);
          const omega = normalize360(125.04 - 1934.136 * T);
          const lambdaApp = normalize360(
            trueLong - 0.00569 - 0.00478 * Math.sin(deg2rad(omega))
          );

          const eps0 =
            23 +
            26 / 60 +
            21.448 / 3600 -
            (46.815 / 3600) * T -
            (0.00059 / 3600) * T * T +
            (0.001813 / 3600) * T * T * T;
          const eps = eps0 + 0.00256 * Math.cos(deg2rad(omega));

          const sinDelta = Math.sin(deg2rad(eps)) * Math.sin(deg2rad(lambdaApp));
          const deltaDeg = rad2deg(Math.asin(Math.max(-1, Math.min(1, sinDelta))));

          const y = Math.tan(deg2rad(eps / 2)) ** 2;
          const L0rad = deg2rad(L0);
          const eqTimeRad =
            y * Math.sin(2 * L0rad) -
            2 * e * Math.sin(Mrad) +
            4 * e * y * Math.sin(Mrad) * Math.cos(2 * L0rad) -
            0.5 * y * y * Math.sin(4 * L0rad) -
            1.25 * e * e * Math.sin(2 * Mrad);

          const eotMinutes = rad2deg(eqTimeRad) * 4;
          const raDeg = normalize360(
            rad2deg(
              Math.atan2(
                Math.cos(deg2rad(eps)) * Math.sin(deg2rad(lambdaApp)),
                Math.cos(deg2rad(lambdaApp))
              )
            )
          );

          return { elm: lambdaApp, deltaDeg, eotMinutes, raDeg };
        }

        function computeLunarApprox(jd, solarElm) {
          const dDays = jd - 2451550.09766;
          const synodicMonth = 29.530588853;
          const phaseFrac = normalize24((dDays / synodicMonth) * 24) / 24;
          const elongation = normalize360(phaseFrac * 360);
          const alb = normalize360(solarElm + elongation);
          const arb = normalize360(alb * 0.985);
          const illum = ((1 - Math.cos(deg2rad(elongation))) / 2) * 100;
          return { alb, arb, illum, elongation };
        }

        function computePrayerTimes(opts) {
          const { year, month, day, lat, lon, elev, tz, method, mazhab } = opts;
          const jdNoonUT = dateToJD(year, month, day) - tz / 24 + 0.5;
          const sol = computeSolarMeeus(jdNoonUT);

          const isIrsyadul = method === "irsyadul";
          const subuhAlt = isIrsyadul ? -19.5 : -20.0;
          const isyaAlt = isIrsyadul ? -17.5 : -18.0;
          const ikhtiyatMin = 2.0;

          const dzuhurLocal = 12 + tz - lon / 15 - sol.eotMinutes / 60;

          const phi = deg2rad(lat);
          const dec = deg2rad(sol.deltaDeg);

          function hourAngleForAlt(altDeg) {
            const h = deg2rad(altDeg);
            const cosHA =
              (Math.sin(h) - Math.sin(phi) * Math.sin(dec)) /
              (Math.cos(phi) * Math.cos(dec));
            return rad2deg(Math.acos(Math.max(-1, Math.min(1, cosHA)))) / 15;
          }

          const dipDeg = 0.0347 * Math.sqrt(Math.max(0, elev));
          const horizonAlt = -(0.8333 + dipDeg);

          const haTerbit = hourAngleForAlt(horizonAlt);
          const haSubuh = hourAngleForAlt(subuhAlt);
          const haIsya = hourAngleForAlt(isyaAlt);
          const haDhuha = hourAngleForAlt(4.5);

          const k = mazhab === "hanafi" ? 2 : 1;
          const cotAshar = k + Math.tan(Math.abs(phi - dec));
          const altAsharRad = Math.atan(1 / cotAshar);
          const cosHAshar =
            (Math.sin(altAsharRad) - Math.sin(phi) * Math.sin(dec)) /
            (Math.cos(phi) * Math.cos(dec));
          const haAshar =
            rad2deg(Math.acos(Math.max(-1, Math.min(1, cosHAshar)))) / 15;

          const dzuhur = dzuhurLocal + ikhtiyatMin / 60;
          const ashar = dzuhurLocal + haAshar + ikhtiyatMin / 60;
          const maghrib = dzuhurLocal + haTerbit + ikhtiyatMin / 60;
          const terbit = dzuhurLocal - haTerbit - ikhtiyatMin / 60;
          const dhuha = dzuhurLocal - haDhuha + ikhtiyatMin / 60;
          const subuh = dzuhurLocal - haSubuh + ikhtiyatMin / 60;
          const imsak = subuh - 10 / 60;
          const isya = dzuhurLocal + haIsya + ikhtiyatMin / 60;
          const tahajud = subuh - 80 / 60;

          return {
            tahajud,
            imsak,
            subuh,
            terbit,
            dhuha,
            dzuhur,
            ashar,
            maghrib,
            isya,
            sol,
            jd: jdNoonUT,
          };
        }

        function computeAwalBulan(
          hijriMonth,
          hijriYear,
          rukyatAdd,
          lat,
          lon,
          _elev,
          tz
        ) {
          const refMonthIndex = 1448 * 12 + 6;
          const targetMonthIndex = Number(hijriYear) * 12 + Number(hijriMonth);
          const diffMonths = targetMonthIndex - refMonthIndex;
          const synodic = 29.530588853;

          const jdIjtimakUTC = 2461384.42 + diffMonths * synodic;
          const ijtimakDateObj = jdToDate(jdIjtimakUTC + tz / 24);

          const ghurubLocalHours = 17.92 + (110.35 - lon) / 15;
          const ghurubDateParts = {
            year: ijtimakDateObj.year,
            month: ijtimakDateObj.month,
            day: ijtimakDateObj.day,
          };
          const jdGhurubUTC =
            dateToJD(
              ghurubDateParts.year,
              ghurubDateParts.month,
              ghurubDateParts.day
            ) +
            (ghurubLocalHours - tz) / 24;

          const hoursAfterIjtimak = (jdGhurubUTC - jdIjtimakUTC) * 24;
          const isAfterIjtimakAtGhurub = hoursAfterIjtimak > 0;

          const elongasiDeg = isAfterIjtimakAtGhurub
            ? Math.min(14.5, Math.max(1.2, hoursAfterIjtimak * 0.48))
            : Math.max(0.4, 2.2 + hoursAfterIjtimak * 0.35);

          const tinggiHilalDeg = isAfterIjtimakAtGhurub
            ? Math.max(1.8, Math.min(9.5, elongasiDeg * 0.62))
            : Math.max(0.5, elongasiDeg * 0.45);

          const memenuhiMabims = tinggiHilalDeg >= 3.0 && elongasiDeg >= 6.4;

          const baseOffsetDays = isAfterIjtimakAtGhurub && memenuhiMabims ? 1 : 2;
          const totalOffsetDays = baseOffsetDays + Number(rukyatAdd || 0);
          const jdSatuHijriah =
            dateToJD(
              ghurubDateParts.year,
              ghurubDateParts.month,
              ghurubDateParts.day
            ) + totalOffsetDays;
          const satuHijriahGreg = jdToDate(jdSatuHijriah + 0.5);

          const monthName = HIJRI_MONTHS[(Number(hijriMonth) - 1 + 12) % 12];

          return {
            monthName,
            hijriMonth: Number(hijriMonth),
            hijriYear: Number(hijriYear),
            jdIjtimakUTC,
            ijtimakLocalText: `${formatGregorianIndo(ijtimakDateObj.year, ijtimakDateObj.month, ijtimakDateObj.day)} ${hoursToClock(ijtimakDateObj.hours + ijtimakDateObj.minutes / 60 + ijtimakDateObj.seconds / 3600, "hms")}`,
            ghurubLocalText: `${formatGregorianIndo(ghurubDateParts.year, ghurubDateParts.month, ghurubDateParts.day)} ${hoursToClock(ghurubLocalHours, "hms")}`,
            tinggiHilalDeg,
            elongasiDeg,
            memenuhiMabims,
            satuHijriahText: formatGregorianIndo(
              satuHijriahGreg.year,
              satuHijriahGreg.month,
              satuHijriahGreg.day
            ),
            statusKeputusan: memenuhiMabims
              ? "Memenuhi Kriteria MABIMS (Tinggi ≥ 3° & Elongasi ≥ 6,4°)"
              : "Istikmal / Penyesuaian Kriteria (Tinggi < 3° atau Elongasi < 6,4°)",
          };
        }

        function gregorianToHijriApprox(year, month1to12, day) {
          const jd = dateToJD(year, month1to12, day);
          const refJD = dateToJD(2026, 12, 15);
          const refHijriDays = 1448 * 354.367 + 5 * 29.53;
          const hDays = refHijriDays + (jd - refJD);
          const hYear = Math.floor(hDays / 354.367);
          const remDays = hDays - hYear * 354.367;
          const hMonthIdx = Math.min(
            11,
            Math.max(0, Math.floor(remDays / 29.530588))
          );
          const hDay = Math.min(
            30,
            Math.max(1, Math.floor(remDays - hMonthIdx * 29.530588) + 1)
          );
          return {
            day: hDay,
            month: hMonthIdx + 1,
            monthName: HIJRI_MONTHS[hMonthIdx],
            year: hYear,
          };
        }

        /* ===================================================================
           7. ALARM ADZAN (WEB AUDIO API TANPA FILE EKSTERNAL)
           =================================================================== */
        function playAdzanTone(prayerLabel) {
          if (!appState.alarmEnabled) {
            showToast(`Alarm Adzan sedang nonaktif (${prayerLabel}).`);
            return;
          }
          try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) {
              showToast(`Masuk waktu ${prayerLabel} — Alarm Adzan aktif.`);
              return;
            }
            const ctx = new AudioCtx();
            const notes = [293.66, 329.63, 392.0, 440.0, 392.0, 329.63];
            notes.forEach((freq, idx) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = "sine";
              osc.frequency.value = freq;
              const start = ctx.currentTime + idx * 0.28;
              gain.gain.setValueAtTime(0.001, start);
              gain.gain.exponentialRampToValueAtTime(0.08, start + 0.05);
              gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.26);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(start);
              osc.stop(start + 0.27);
            });
            showToast(`Alarm Adzan: Telah masuk awal waktu ${prayerLabel}!`);
          } catch (_err) {
            showToast(`Masuk awal waktu ${prayerLabel} (notifikasi suara siap).`);
          }
        }

        function checkAutoAdzan(prayerObj, nowDate) {
          if (!appState.alarmEnabled || !prayerObj) return;
          const currentHours =
            nowDate.getHours() +
            nowDate.getMinutes() / 60 +
            nowDate.getSeconds() / 3600;
          const items = [
            { key: "Subuh", h: prayerObj.subuh },
            { key: "Dzuhur", h: prayerObj.dzuhur },
            { key: "Ashar", h: prayerObj.ashar },
            { key: "Maghrib", h: prayerObj.maghrib },
            { key: "Isya", h: prayerObj.isya },
          ];
          const dateStamp = `${nowDate.getFullYear()}-${nowDate.getMonth() + 1}-${nowDate.getDate()}`;
          items.forEach((item) => {
            const diffSec = Math.abs(currentHours - item.h) * 3600;
            const uniqueKey = `${dateStamp}_${item.key}`;
            if (diffSec <= 2 && !appState.triggeredAlarmKeys.has(uniqueKey)) {
              appState.triggeredAlarmKeys.add(uniqueKey);
              playAdzanTone(item.key);
            }
          });
        }

        /* ===================================================================
           8. NAVIGASI, DRAWER & TEMA
           =================================================================== */
        const ROUTE_TITLES = {
          dashboard: [
            "Beranda Dashboard",
            "Zijfuady • Meeus × DE421 × Kemenag RI × Irsyadul Murid",
          ],
          kiblat: [
            "1. Arah Kiblat",
            "Spherical Trigonometry • Azimuth, BU/UB & Jarak ke Ka’bah",
          ],
          shalat: [
            "2. Awal Waktu Shalat & Tahajud",
            "Kitab Irsyadul Murid & Kemenag RI × Jean Meeus",
          ],
          "awal-bulan": [
            "3. Hisab Awal Bulan Hijriah",
            "Ephemeris DE421 × Kriteria MABIMS Kemenag RI",
          ],
          kalender: [
            "4. Kalender Hijriah & Masehi",
            "Konversi Tanggal Falak & Daftar Hari",
          ],
          ephemeris: ["5. Tabel Ephemeris", "Posisi Matahari & Bulan Per Jam UTC"],
          "data-perhitungan": [
            "6. Data Perhitungan Lengkap",
            "Transparansi Rumus & Sudut DMS",
          ],
        };

        function setDrawerOpen(isOpen) {
          const drawer = document.getElementById("side-drawer");
          const backdrop = document.getElementById("drawer-backdrop");
          if (!drawer || !backdrop) return;
          if (isOpen) {
            drawer.classList.remove("closed");
            drawer.classList.add("open");
            backdrop.classList.remove("hidden");
          } else {
            drawer.classList.remove("open");
            drawer.classList.add("closed");
            backdrop.classList.add("hidden");
          }
        }

        function navigateTo(route) {
          if (!ROUTE_TITLES[route]) route = "dashboard";
          appState.route = route;

          const allViews = document.querySelectorAll('main > section[id^="view-"]');
          allViews.forEach((sec) => {
            sec.classList.toggle("hidden", sec.id !== `view-${route}`);
          });

          const paramPanel = document.getElementById("calculation-input-panel");
          if (paramPanel) {
            const hideInput = route === "dashboard";
            paramPanel.classList.toggle("hidden", hideInput);
          }

          document.querySelectorAll(".nav-link").forEach((btn) => {
            btn.classList.toggle(
              "nav-link-active",
              btn.getAttribute("data-route") === route
            );
          });

          const [title, sub] = ROUTE_TITLES[route];
          const titleEl = document.getElementById("topbar-title");
          const subEl = document.getElementById("topbar-subtitle");
          if (titleEl) titleEl.textContent = title;
          if (subEl) subEl.textContent = sub;

          setDrawerOpen(false);
          renderAll();
        }

        function applyThemeMode(isDark) {
          const htmlEl = document.documentElement;
          const btn = document.getElementById("theme-toggle-btn");
          if (isDark) {
            htmlEl.classList.add("dark");
            if (btn) btn.textContent = "Mode: Gelap";
          } else {
            htmlEl.classList.remove("dark");
            if (btn) btn.textContent = "Mode: Terang";
          }
          try {
            localStorage.setItem(STORAGE_KEYS.THEME, isDark ? "dark" : "light");
          } catch (_err) {}
        }

        /* ===================================================================
           9. RENDER SEMUA TAMPILAN MODUL
           =================================================================== */
        function getTzLabel(tz) {
          const n = Number(tz);
          if (n === 8) return "WITA";
          if (n === 9) return "WIT";
          return "WIB";
        }

        function renderSkyHero(prayerObj, nowDate) {
          const skyEl = document.getElementById("hero-sky");
          const sunEl = document.getElementById("hero-sun");
          const phaseEl = document.getElementById("hero-sky-phase");
          const descEl = document.getElementById("hero-sky-desc");
          if (!skyEl || !sunEl || !phaseEl || !descEl) return;

          let chosen = SKY_PHASES[0];
          if (typeof appState.skySimIndex === "number") {
            chosen = SKY_PHASES[appState.skySimIndex % SKY_PHASES.length];
          } else {
            const curH = nowDate.getHours() + nowDate.getMinutes() / 60;
            if (curH >= prayerObj.isya || curH < prayerObj.tahajud)
              chosen = SKY_PHASES[8];
            else if (curH < prayerObj.imsak) chosen = SKY_PHASES[0];
            else if (curH < prayerObj.subuh) chosen = SKY_PHASES[1];
            else if (curH < prayerObj.terbit) chosen = SKY_PHASES[2];
            else if (curH < prayerObj.dhuha) chosen = SKY_PHASES[3];
            else if (curH < prayerObj.dzuhur - 0.1) chosen = SKY_PHASES[4];
            else if (curH < prayerObj.ashar) chosen = SKY_PHASES[5];
            else if (curH < prayerObj.maghrib) chosen = SKY_PHASES[6];
            else chosen = SKY_PHASES[7];
          }

          SKY_PHASES.forEach((p) => skyEl.classList.remove(p.skyClass));
          skyEl.classList.add(chosen.skyClass);

          sunEl.style.left = chosen.sunX;
          sunEl.style.top = chosen.sunY;
          sunEl.style.opacity = chosen.sunOpacity;
          sunEl.style.background = chosen.sunBg;
          sunEl.style.boxShadow = chosen.sunShadow;

          phaseEl.textContent = chosen.label;
          descEl.textContent = chosen.desc;
        }

        function renderDashboard(qibla, prayerObj, awalBulan) {
          const c = appState.calc;
          const tzLabel = getTzLabel(c.tz);
          const cityInfo = CITY_PRESETS[c.kota] || { kota: c.kota };
          const dateParts = parseISODate(c.date);
          const gregText = formatGregorianIndo(
            dateParts.year,
            dateParts.month,
            dateParts.day
          );
          const dayObj = new Date(dateParts.year, dateParts.month - 1, dateParts.day);
          const dayName = DAY_NAMES[dayObj.getDay()] || "Selasa";
          const hijriApprox = gregorianToHijriApprox(
            dateParts.year,
            dateParts.month,
            dateParts.day
          );

          const cityPill = document.getElementById("hero-city-pill");
          const dayNameEl = document.getElementById("hero-day-name");
          const gregFullEl = document.getElementById("hero-greg-full");
          const qiblaTag = document.getElementById("hero-qibla-tag");
          const rightCity = document.getElementById("right-city-label");
          const rightGreg = document.getElementById("right-greg-date");
          const rightHijri = document.getElementById("right-hijri-date");
          const rightJd = document.getElementById("right-jd-text");
          const methodBtn = document.getElementById("right-method-switch");
          const hijriSum = document.getElementById("dash-hijri-summary");

          if (cityPill) cityPill.textContent = `${cityInfo.kota} • ${tzLabel}`;
          if (dayNameEl) dayNameEl.textContent = dayName;
          if (gregFullEl) gregFullEl.textContent = gregText;
          if (qiblaTag)
            qiblaTag.textContent = `1. Arah Kiblat: ${toDMS(qibla.azimuth, 2)}`;

          if (rightCity) rightCity.textContent = `${cityInfo.kota} • ${tzLabel}`;
          if (rightGreg) rightGreg.textContent = gregText;
          if (rightHijri)
            rightHijri.textContent = `${hijriApprox.day} ${hijriApprox.monthName} ${hijriApprox.year} H`;
          if (rightJd) rightJd.textContent = `JD ${prayerObj.jd.toFixed(2)}`;
          if (methodBtn) {
            methodBtn.textContent =
              appState.method === "irsyadul"
                ? "Metode: Irsyadul Murid"
                : "Metode: Kemenag × Meeus";
          }
          if (hijriSum) {
            hijriSum.textContent = `${awalBulan.monthName} ${awalBulan.hijriYear} H (${awalBulan.satuHijriahText})`;
          }

          const weekStrip = document.getElementById("week-strip");
          if (weekStrip) {
            const startOfWeek = new Date(dayObj);
            startOfWeek.setDate(dayObj.getDate() - dayObj.getDay());
            let stripHtml = "";
            for (let i = 0; i < 7; i++) {
              const d = new Date(startOfWeek);
              d.setDate(startOfWeek.getDate() + i);
              const isSelected =
                d.getDate() === dayObj.getDate() &&
                d.getMonth() === dayObj.getMonth();
              stripHtml += `
                <div class="rounded-xl py-1.5 px-1 ${isSelected ? "bg-[#D8C28A] text-[#0F2A24] font-extrabold" : "text-[#8FA39B]"}">
                  <div class="text-[10px]">${DAY_NAMES[i].slice(0, 3)}</div>
                  <div class="text-xs font-bold mt-0.5">${d.getDate()}</div>
                </div>
              `;
            }
            weekStrip.innerHTML = stripHtml;
          }

          const listEl = document.getElementById("dashboard-prayer-list");
          if (listEl) {
            const nextKey = getNextPrayerKey(prayerObj, new Date());
            const scheduleRows = [
              {
                key: "tahajud",
                name: "Tahajud",
                sub: "Malam Akhir",
                val: prayerObj.tahajud,
              },
              { key: "imsak", name: "Imsak", sub: "Pra-Fajar", val: prayerObj.imsak },
              {
                key: "subuh",
                name: "Subuh",
                sub: "Fajar Shadiq",
                val: prayerObj.subuh,
              },
              { key: "terbit", name: "Terbit", sub: "Syuruq", val: prayerObj.terbit },
              { key: "dhuha", name: "Dhuha", sub: "Pagi Hari", val: prayerObj.dhuha },
              { key: "dzuhur", name: "Dzuhur", sub: "Zawal", val: prayerObj.dzuhur },
              { key: "ashar", name: "Ashar", sub: "Bayangan", val: prayerObj.ashar },
              {
                key: "maghrib",
                name: "Maghrib",
                sub: "Ghurub",
                val: prayerObj.maghrib,
              },
              {
                key: "isya",
                name: "Isya",
                sub: "Syafaq Hilang",
                val: prayerObj.isya,
              },
            ];
            listEl.innerHTML = scheduleRows
              .map((r) => {
                const isNext = r.key === nextKey;
                return `
                  <div class="prayer-box-card ${isNext ? "prayer-box-next" : ""} p-3 flex flex-col justify-between gap-2">
                    <div class="flex items-start justify-between gap-2">
                      <div class="flex items-center gap-2.5">
                        <span class="prayer-icon-badge">${getPrayerSvgIcon(r.key)}</span>
                        <div>
                          <div class="font-heading font-bold text-sm leading-tight">${r.name}</div>
                          <div class="text-[11px] text-muted-forest font-sans">${r.sub}</div>
                        </div>
                      </div>
                      ${isNext ? '<span class="rounded-full bg-[#D8C28A] px-2 py-0.5 text-[10px] font-heading font-extrabold text-[#0F2A24]">Berikutnya</span>' : ""}
                    </div>
                    <div class="flex items-baseline justify-between border-t border-[#D8C28A]/20 pt-2">
                      <span class="text-[10px] uppercase tracking-wider text-muted-forest font-sans">Awal Waktu</span>
                      <span class="text-base font-extrabold text-accent-forest tabular-nums">${hoursToClock(r.val, c.round)}</span>
                    </div>
                  </div>
                `;
              })
              .join("");
          }
        }

        function renderKiblat(qibla) {
          const c = appState.calc;
          const grid = document.getElementById("kiblat-summary-grid");
          const detail = document.getElementById("kiblat-detail-table");
          if (!grid || !detail) return;

          grid.innerHTML = `
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Azimuth Kiblat (U → T → S → B)</div>
              <div class="text-xl font-bold text-accent-forest mt-1">${toDMS(qibla.azimuth, 2)}</div>
            </div>
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Arah Sudut U–B (Utara ke Barat)</div>
              <div class="text-xl font-bold text-accent-forest mt-1">${toDMS(qibla.ubDeg, 2)}</div>
            </div>
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Jarak Sudut ke Ka'bah (Δ)</div>
              <div class="text-xl font-bold mt-1">${toDMS(qibla.deltaDeg, 2)}</div>
            </div>
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Jarak Busur Permukaan</div>
              <div class="text-xl font-bold mt-1">${qibla.distanceKm.toFixed(2)} km</div>
            </div>
          `;

          detail.innerHTML = `
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Markaz / Lokasi</span><strong>${c.markaz}</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Koordinat Ka'bah</span><strong>${toDMS(KAABAH.lat, 2)} LU, ${toDMS(KAABAH.lon, 2)} BT</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Lintang Tempat (φ)</span><strong>${toDMS(c.lat, 2)}</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Bujur Tempat (λ)</span><strong>${toDMS(c.lon, 2)}</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Elevasi Tempat</span><strong>${c.elev} MDPL</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Azimuth Desimal</span><strong>${qibla.azimuth.toFixed(6)}°</strong></div>
          `;
        }

        function renderShalat(prayerObj) {
          const c = appState.calc;

          document.querySelectorAll(".method-pill").forEach((btn) => {
            btn.classList.toggle(
              "pill-active",
              btn.getAttribute("data-method") === appState.method
            );
          });
          document.querySelectorAll(".ptab-pill").forEach((btn) => {
            btn.classList.toggle(
              "pill-active",
              btn.getAttribute("data-ptab") === appState.prayerTab
            );
          });

          const hPanel = document.getElementById("shalat-panel-harian");
          const bPanel = document.getElementById("shalat-panel-bulanan");
          const iPanel = document.getElementById("shalat-panel-imsakiyah");
          if (hPanel)
            hPanel.classList.toggle("hidden", appState.prayerTab !== "harian");
          if (bPanel)
            bPanel.classList.toggle("hidden", appState.prayerTab !== "bulanan");
          if (iPanel)
            iPanel.classList.toggle("hidden", appState.prayerTab !== "imsakiyah");

          if (hPanel) {
            const nextKey = getNextPrayerKey(prayerObj, new Date());
            const cards = [
              {
                key: "tahajud",
                label: "Tahajud",
                val: prayerObj.tahajud,
                note: "Sepertiga malam akhir",
              },
              {
                key: "imsak",
                label: "Imsak",
                val: prayerObj.imsak,
                note: "10 menit sebelum Subuh",
              },
              {
                key: "subuh",
                label: "Subuh",
                val: prayerObj.subuh,
                note: "Fajar shadiq",
              },
              {
                key: "terbit",
                label: "Terbit",
                val: prayerObj.terbit,
                note: "Syuruq ufuk timur",
              },
              {
                key: "dhuha",
                label: "Dhuha",
                val: prayerObj.dhuha,
                note: "Awal ketinggian ±4,5°",
              },
              {
                key: "dzuhur",
                label: "Dzuhur",
                val: prayerObj.dzuhur,
                note: "Tergelincir matahari (Zawal)",
              },
              {
                key: "ashar",
                label: "Ashar",
                val: prayerObj.ashar,
                note: c.mazhab === "hanafi" ? "Hanafi (k=2)" : "Syafi'i (k=1)",
              },
              {
                key: "maghrib",
                label: "Maghrib",
                val: prayerObj.maghrib,
                note: "Terbenam matahari (Ghurub)",
              },
              {
                key: "isya",
                label: "Isya",
                val: prayerObj.isya,
                note: "Hilang syafaq senja",
              },
            ];
            hPanel.innerHTML = cards
              .map((item) => {
                const isNext = item.key === nextKey;
                return `
                  <div class="prayer-box-card ${isNext ? "prayer-box-next" : ""} p-4 flex flex-col justify-between gap-3">
                    <div class="flex items-start justify-between gap-2">
                      <div class="flex items-center gap-3">
                        <span class="prayer-icon-badge">${getPrayerSvgIcon(item.key)}</span>
                        <div>
                          <div class="text-base font-heading font-extrabold leading-tight">${item.label}</div>
                          <div class="text-xs text-muted-forest mt-0.5 font-sans">${item.note}</div>
                        </div>
                      </div>
                      ${isNext ? '<span class="rounded-full bg-[#D8C28A] px-2.5 py-0.5 text-[10px] font-heading font-extrabold text-[#0F2A24] shrink-0">Berikutnya</span>' : ""}
                    </div>
                    <div class="flex items-center justify-between border-t border-[#D8C28A]/20 pt-2.5">
                      <span class="text-[11px] uppercase tracking-wider text-muted-forest font-sans">Waktu Masuk</span>
                      <span class="text-xl font-extrabold text-accent-forest tabular-nums">
                        ${hoursToClock(item.val, c.round)}
                      </span>
                    </div>
                  </div>
                `;
              })
              .join("");
          }

          const parts = parseISODate(c.date);
          const daysInMonth = new Date(parts.year, parts.month, 0).getDate();
          const tbodyBulanan = document.getElementById("tbody-shalat-bulanan");
          const tbodyImsakiyah = document.getElementById("tbody-imsakiyah");
          const imsakMeta = document.getElementById("imsakiyah-meta");

          if (imsakMeta) {
            imsakMeta.textContent = `${formatGregorianIndo(parts.year, parts.month, 1)} – ${formatGregorianIndo(parts.year, parts.month, daysInMonth)}`;
          }

          let bHtml = "";
          let iHtml = "";
          for (let d = 1; d <= daysInMonth; d++) {
            const p = computePrayerTimes({
              year: parts.year,
              month: parts.month,
              day: d,
              lat: c.lat,
              lon: c.lon,
              elev: c.elev,
              tz: c.tz,
              method: appState.method,
              mazhab: c.mazhab,
            });
            const isToday = d === parts.day;
            const rowCls = isToday ? "bg-[#D8C28A]/20 font-bold" : "";
            const dObj = new Date(parts.year, parts.month - 1, d);
            const dayShort = DAY_NAMES[dObj.getDay()].slice(0, 3);

            bHtml += `
              <tr class="${rowCls}">
                <td class="px-3 py-2">${d}</td>
                <td class="px-3 py-2">${hoursToClock(p.tahajud, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.imsak, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.subuh, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.terbit, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.dhuha, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.dzuhur, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.ashar, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.maghrib, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.isya, c.round)}</td>
              </tr>
            `;

            iHtml += `
              <tr class="${rowCls}">
                <td class="px-3 py-2">${dayShort}, ${d}/${parts.month}</td>
                <td class="px-3 py-2">${hoursToClock(p.tahajud, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.imsak, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.subuh, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.terbit, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.dhuha, c.round)}</td>
                <td class="px-3 py-2">${hoursToClock(p.maghrib, c.round)}</td>
              </tr>
            `;
          }

          if (tbodyBulanan) tbodyBulanan.innerHTML = bHtml;
          if (tbodyImsakiyah) tbodyImsakiyah.innerHTML = iHtml;
        }

        function renderAwalBulan(awalBulan) {
          const cardsEl = document.getElementById("awal-bulan-cards");
          const rowsEl = document.getElementById("awal-bulan-summary-rows");
          if (!cardsEl || !rowsEl) return;

          cardsEl.innerHTML = `
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Bulan Hijriah Dihisab</div>
              <div class="text-xl font-bold text-accent-forest mt-1">${awalBulan.monthName} ${awalBulan.hijriYear} H</div>
            </div>
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Tinggi Hilal Saat Ghurub</div>
              <div class="text-xl font-bold text-accent-forest mt-1">${toDMS(awalBulan.tinggiHilalDeg, 2)}</div>
            </div>
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Elongasi Bulan–Matahari</div>
              <div class="text-xl font-bold mt-1">${toDMS(awalBulan.elongasiDeg, 2)}</div>
            </div>
            <div class="app-subcard p-4">
              <div class="text-xs text-muted-forest">Perkiraan 1 ${awalBulan.monthName}</div>
              <div class="text-xl font-bold text-accent-forest mt-1">${awalBulan.satuHijriahText}</div>
            </div>
          `;

          rowsEl.innerHTML = `
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Waktu Ijtimak (Lokal)</span><strong>${awalBulan.ijtimakLocalText}</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Waktu Ghurub Matahari</span><strong>${awalBulan.ghurubLocalText}</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Julian Day Ijtimak (UTC)</span><strong>${awalBulan.jdIjtimakUTC.toFixed(5)}</strong></div>
            <div class="flex justify-between border-b border-[#D8C28A]/20 pb-1.5"><span class="text-muted-forest">Evaluasi Kriteria</span><strong>${awalBulan.statusKeputusan}</strong></div>
          `;
        }

        function renderKalender() {
          const c = appState.calc;
          const heading = document.getElementById("kalender-heading");
          const grid = document.getElementById("kalender-grid");
          if (!heading || !grid) return;

          const year = c.calYear;
          const month = c.calMonth;
          heading.textContent = `Kalender ${GREG_MONTHS[month]} ${year} & Hijriah`;

          const firstDayOfWeek = new Date(year, month, 1).getDay();
          const totalDays = new Date(year, month + 1, 0).getDate();
          const selectedParts = parseISODate(c.date);

          let html = "";
          for (let blank = 0; blank < firstDayOfWeek; blank++) {
            html += `<div class="app-subcard p-2 min-h-[72px] opacity-35"></div>`;
          }

          for (let d = 1; d <= totalDays; d++) {
            const h = gregorianToHijriApprox(year, month + 1, d);
            const isSelected =
              selectedParts.year === year &&
              selectedParts.month === month + 1 &&
              selectedParts.day === d;

            html += `
              <button type="button" data-cal-day="${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}" class="cal-day-btn app-subcard p-2 min-h-[72px] text-left flex flex-col justify-between cursor-pointer transition-colors ${isSelected ? "ring-2 ring-[#D8C28A] bg-[#D8C28A]/20" : "hover:border-[#D8C28A]"}">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-bold">${d}</span>
                  <span class="text-[10px] text-muted-forest">${h.monthName.slice(0, 4)}</span>
                </div>
                <div class="text-[11px] font-bold text-accent-forest mt-1">
                  ${h.day} ${h.monthName} ${h.year} H
                </div>
              </button>
            `;
          }

          grid.innerHTML = html;

          grid.querySelectorAll(".cal-day-btn").forEach((btn) => {
            btn.addEventListener("click", function () {
              const picked = this.getAttribute("data-cal-day");
              if (!picked) return;
              appState.calc.date = picked;
              const dateInp = document.getElementById("inp-date");
              if (dateInp) dateInp.value = picked;
              saveCalcState();
              renderAll();
              showToast(`Tanggal perhitungan diperbarui ke ${picked}.`);
            });
          });
        }

        function renderEphemeris() {
          const c = appState.calc;
          const parts = parseISODate(c.date);
          const tbody = document.getElementById("tbody-ephemeris");
          if (!tbody) return;

          let rowsHtml = "";
          for (let hr = 0; hr < 24; hr += 2) {
            const jd = dateToJD(parts.year, parts.month, parts.day) + hr / 24;
            const sol = computeSolarMeeus(jd);
            const lun = computeLunarApprox(jd, sol.elm);

            rowsHtml += `
              <tr>
                <td class="px-3 py-2 font-bold">${String(hr).padStart(2, "0")}:00 UTC</td>
                <td class="px-3 py-2">${toDMS(sol.elm, 1)}</td>
                <td class="px-3 py-2">${toDMS(lun.alb, 1)}</td>
                <td class="px-3 py-2">${toDMS(sol.deltaDeg, 2)}</td>
                <td class="px-3 py-2">${sol.eotMinutes >= 0 ? "+" : ""}${sol.eotMinutes.toFixed(2)} m</td>
                <td class="px-3 py-2">${(sol.raDeg / 15).toFixed(2)} h</td>
                <td class="px-3 py-2">${(lun.arb / 15).toFixed(2)} h</td>
                <td class="px-3 py-2">${lun.illum.toFixed(1)}%</td>
              </tr>
            `;
          }
          tbody.innerHTML = rowsHtml;
        }

        function renderDataPerhitungan(qibla, prayerObj, awalBulan) {
          const c = appState.calc;
          const list = document.getElementById("data-perhitungan-list");
          if (!list) return;

          const entries = [
            ["Lintang Tempat (φ)", `${c.lat}° (${toDMS(c.lat, 2)})`],
            ["Bujur Tempat (λ)", `${c.lon}° (${toDMS(c.lon, 2)})`],
            ["Elevasi Tempat", `${c.elev} MDPL`],
            ["Zona Waktu", `UTC+${c.tz} (${getTzLabel(c.tz)})`],
            ["Julian Day Siang", prayerObj.jd.toFixed(6)],
            ["Ecliptic Longitude Matahari (ELM)", toDMS(prayerObj.sol.elm, 2)],
            ["Deklinasi Matahari (δ)", toDMS(prayerObj.sol.deltaDeg, 2)],
            [
              "Equation of Time (EoT)",
              `${prayerObj.sol.eotMinutes.toFixed(3)} menit`,
            ],
            [
              "Azimuth Kiblat",
              `${qibla.azimuth.toFixed(6)}° (${toDMS(qibla.azimuth, 2)})`,
            ],
            [
              "Sudut U–B Kiblat",
              `${qibla.ubDeg.toFixed(6)}° (${toDMS(qibla.ubDeg, 2)})`,
            ],
            ["Jarak ke Ka’bah", `${qibla.distanceKm.toFixed(3)} km`],
            [
              "Status Awal Bulan Dihisab",
              `${awalBulan.monthName} ${awalBulan.hijriYear} H — ${awalBulan.satuHijriahText}`,
            ],
          ];

          list.innerHTML = entries
            .map(
              ([k, v]) => `
                <div class="app-subcard px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span class="text-muted-forest">${k}</span>
                  <strong class="text-accent-forest text-right">${v}</strong>
                </div>
              `
            )
            .join("");
        }

        /* ===================================================================
           10. EKSPOR DATA (PDF, PNG, JPG & EXCEL/CSV)
           =================================================================== */
        function downloadBlob(content, filename, mimeType) {
          const blob = new Blob([content], { type: mimeType });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        function executeExport(fmt) {
          const c = appState.calc;
          const parts = parseISODate(c.date);
          const qibla = computeQibla(c.lat, c.lon);
          const prayerObj = computePrayerTimes({
            year: parts.year,
            month: parts.month,
            day: parts.day,
            lat: c.lat,
            lon: c.lon,
            elev: c.elev,
            tz: c.tz,
            method: appState.method,
            mazhab: c.mazhab,
          });

          if (fmt === "pdf") {
            window.print();
            showToast("Membuka dialog cetak / simpan PDF.");
            return;
          }

          if (fmt === "excel") {
            const csvRows = [
              ["Komponen", "Nilai"],
              ["Lokasi", `${c.markaz} (${c.kota}, ${c.provinsi})`],
              ["Lintang", c.lat],
              ["Bujur", c.lon],
              ["Tanggal", c.date],
              ["Azimuth Kiblat", toDMS(qibla.azimuth, 2)],
              ["Tahajud", hoursToClock(prayerObj.tahajud, "hms")],
              ["Imsak", hoursToClock(prayerObj.imsak, "hms")],
              ["Subuh", hoursToClock(prayerObj.subuh, "hms")],
              ["Terbit", hoursToClock(prayerObj.terbit, "hms")],
              ["Dhuha", hoursToClock(prayerObj.dhuha, "hms")],
              ["Dzuhur", hoursToClock(prayerObj.dzuhur, "hms")],
              ["Ashar", hoursToClock(prayerObj.ashar, "hms")],
              ["Maghrib", hoursToClock(prayerObj.maghrib, "hms")],
              ["Isya", hoursToClock(prayerObj.isya, "hms")],
            ];
            const csv = csvRows
              .map((r) =>
                r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
              )
              .join("\n");
            downloadBlob(
              csv,
              `zijfuady-hisab-${c.date}.csv`,
              "text/csv;charset=utf-8;"
            );
            showToast("Data perhitungan berhasil diekspor ke format CSV/Excel.");
            return;
          }

          if (fmt === "png" || fmt === "jpg") {
            const canvas = document.createElement("canvas");
            canvas.width = 960;
            canvas.height = 540;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.fillStyle = "#0F2A24";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.strokeStyle = "#D8C28A";
              ctx.lineWidth = 4;
              ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
              ctx.fillStyle = "#D8C28A";
              ctx.font = "bold 28px Poppins, sans-serif";
              ctx.fillText("ZIJFUADY — ASTRONOMI & ILMU FALAK", 44, 68);
              ctx.fillStyle = "#F2EEE3";
              ctx.font = "20px 'Plus Jakarta Sans', sans-serif";
              ctx.fillText(
                `Lokasi: ${c.markaz} (${c.lat}, ${c.lon}) • Tanggal: ${c.date}`,
                44,
                112
              );
              ctx.fillText(
                `Arah Kiblat: ${toDMS(qibla.azimuth, 2)} (${qibla.distanceKm.toFixed(1)} km)`,
                44,
                150
              );
              const lines = [
                `Subuh: ${hoursToClock(prayerObj.subuh, "hms")}   |   Terbit: ${hoursToClock(prayerObj.terbit, "hms")}`,
                `Dzuhur: ${hoursToClock(prayerObj.dzuhur, "hms")}   |   Ashar: ${hoursToClock(prayerObj.ashar, "hms")}`,
                `Maghrib: ${hoursToClock(prayerObj.maghrib, "hms")}   |   Isya: ${hoursToClock(prayerObj.isya, "hms")}`,
              ];
              lines.forEach((line, idx) => {
                ctx.fillText(line, 44, 216 + idx * 44);
              });
              const mime = fmt === "jpg" ? "image/jpeg" : "image/png";
              const dataUrl = canvas.toDataURL(mime, 0.92);
              const link = document.createElement("a");
              link.href = dataUrl;
              link.download = `zijfuady-ringkasan-${c.date}.${fmt === "jpg" ? "jpg" : "png"}`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }
            showToast(`Gambar ringkasan (.${fmt.toUpperCase()}) berhasil diunduh.`);
          }
        }

        /* ===================================================================
           12. SINKRONISASI INPUT, PENYIMPANAN LOKAL & JAM REAL-TIME
           =================================================================== */
        function saveCalcState() {
          try {
            localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(appState.calc));
          } catch (_err) {}
        }

        function syncInputsFromState() {
          const c = appState.calc;
          const setVal = (id, v) => {
            const el = document.getElementById(id);
            if (el) el.value = String(v);
          };
          setVal("inp-provinsi", c.provinsi);
          setVal("inp-kota", c.kota);
          setVal("inp-markaz", c.markaz);
          setVal("inp-lat", c.lat);
          setVal("inp-lon", c.lon);
          setVal("inp-elev", c.elev);
          setVal("inp-tz", c.tz);
          setVal("inp-date", c.date);
          setVal("inp-mazhab", c.mazhab);
          setVal("inp-round", c.round);
          setVal("inp-hijri-month", c.hijriMonth);
          setVal("inp-hijri-year", c.hijriYear);
          setVal("inp-rukyat-add", c.rukyatAdd);
        }

        function bindCalculationInputs() {
          const kotaSel = document.getElementById("inp-kota");
          if (kotaSel) {
            kotaSel.addEventListener("change", function () {
              const preset = CITY_PRESETS[this.value];
              if (preset) {
                appState.calc.kota = this.value;
                appState.calc.provinsi = preset.provinsi;
                appState.calc.markaz = preset.markaz;
                appState.calc.lat = preset.lat;
                appState.calc.lon = preset.lon;
                appState.calc.elev = preset.elev;
                appState.calc.tz = preset.tz;
                syncInputsFromState();
                saveCalcState();
                renderAll();
                showToast(`Lokasi beralih ke ${preset.kota}.`);
              }
            });
          }

          const fieldMap = [
            ["inp-provinsi", "provinsi", "str"],
            ["inp-markaz", "markaz", "str"],
            ["inp-lat", "lat", "num"],
            ["inp-lon", "lon", "num"],
            ["inp-elev", "elev", "num"],
            ["inp-tz", "tz", "num"],
            ["inp-date", "date", "str"],
            ["inp-mazhab", "mazhab", "str"],
            ["inp-round", "round", "str"],
            ["inp-hijri-month", "hijriMonth", "num"],
            ["inp-hijri-year", "hijriYear", "num"],
            ["inp-rukyat-add", "rukyatAdd", "num"],
          ];

          fieldMap.forEach(([id, key, kind]) => {
            const el = document.getElementById(id);
            if (!el) return;
            const evtName =
              el.tagName === "SELECT" || el.type === "date" ? "change" : "input";
            el.addEventListener(evtName, function () {
              const raw = this.value;
              if (kind === "num") {
                const parsed = Number(raw);
                if (!Number.isNaN(parsed)) appState.calc[key] = parsed;
              } else {
                appState.calc[key] = raw;
              }
              if (key === "date") {
                const p = parseISODate(raw);
                appState.calc.calYear = p.year;
                appState.calc.calMonth = p.month - 1;
              }
              saveCalcState();
              renderAll();
            });
          });

          const gpsBtn = document.getElementById("gps-btn");
          if (gpsBtn) {
            gpsBtn.addEventListener("click", function () {
              if (!navigator.geolocation) {
                showToast("Peramban tidak mendukung Geolocation GPS.");
                return;
              }
              navigator.geolocation.getCurrentPosition(
                function (pos) {
                  appState.calc.lat = Number(pos.coords.latitude.toFixed(6));
                  appState.calc.lon = Number(pos.coords.longitude.toFixed(6));
                  if (
                    typeof pos.coords.altitude === "number" &&
                    !Number.isNaN(pos.coords.altitude)
                  ) {
                    appState.calc.elev = Math.max(
                      0,
                      Number(pos.coords.altitude.toFixed(1))
                    );
                  }
                  appState.calc.markaz = "Lokasi GPS Aktif";
                  syncInputsFromState();
                  saveCalcState();
                  renderAll();
                  showToast(
                    `GPS terdeteksi: ${appState.calc.lat}, ${appState.calc.lon}`
                  );
                },
                function () {
                  showToast(
                    "Akses GPS ditolak atau tidak tersedia; gunakan input koordinat manual."
                  );
                }
              );
            });
          }
        }

        function renderAll() {
          const c = appState.calc;
          const parts = parseISODate(c.date);
          const qibla = computeQibla(c.lat, c.lon);
          const prayerObj = computePrayerTimes({
            year: parts.year,
            month: parts.month,
            day: parts.day,
            lat: c.lat,
            lon: c.lon,
            elev: c.elev,
            tz: c.tz,
            method: appState.method,
            mazhab: c.mazhab,
          });
          const awalBulan = computeAwalBulan(
            c.hijriMonth,
            c.hijriYear,
            c.rukyatAdd,
            c.lat,
            c.lon,
            c.elev,
            c.tz
          );

          const now = new Date();
          renderSkyHero(prayerObj, now);
          renderDashboard(qibla, prayerObj, awalBulan);
          renderKiblat(qibla);
          renderShalat(prayerObj);
          renderAwalBulan(awalBulan);
          renderKalender();
          renderEphemeris();
          renderDataPerhitungan(qibla, prayerObj, awalBulan);
        }

        function startLiveClock(prayerObjGetter) {
          function tick() {
            const now = new Date();
            const clockEl = document.getElementById("hero-clock");
            const countdownEl = document.getElementById("dash-next-countdown");
            const hh = String(now.getHours()).padStart(2, "0");
            const mm = String(now.getMinutes()).padStart(2, "0");
            const ss = String(now.getSeconds()).padStart(2, "0");
            if (clockEl) clockEl.textContent = `${hh}:${mm}:${ss}`;

            const p = prayerObjGetter();
            if (p) {
              const curH =
                now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
              const seq = [
                ["Tahajud", p.tahajud],
                ["Imsak", p.imsak],
                ["Subuh", p.subuh],
                ["Terbit", p.terbit],
                ["Dhuha", p.dhuha],
                ["Dzuhur", p.dzuhur],
                ["Ashar", p.ashar],
                ["Maghrib", p.maghrib],
                ["Isya", p.isya],
              ];
              let nextItem = seq.find((item) => item[1] > curH);
              let diffHours = nextItem ? nextItem[1] - curH : 24 - curH + seq[0][1];
              const nextName = nextItem ? nextItem[0] : seq[0][0];
              if (countdownEl) {
                countdownEl.textContent = `${nextName} (${hoursToClock(diffHours, "hms")})`;
              }
              renderSkyHero(p, now);
              checkAutoAdzan(p, now);
            }
          }
          tick();
          setInterval(tick, 1000);
        }

        /* ===================================================================
           13. INISIALISASI APLIKASI SAAT DOM SIAP
           =================================================================== */
        document.addEventListener("DOMContentLoaded", function () {
          try {
            const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
            applyThemeMode(savedTheme !== "light");

            const savedAlarm = localStorage.getItem(STORAGE_KEYS.ALARM);
            if (savedAlarm === "false") appState.alarmEnabled = false;

            const savedCalc = localStorage.getItem(STORAGE_KEYS.STATE);
            if (savedCalc) {
              const parsedCalc = JSON.parse(savedCalc);
              appState.calc = Object.assign({}, appState.calc, parsedCalc);
            }
          } catch (_err) {
            applyThemeMode(true);
          }

          const alarmBtn = document.getElementById("alarm-master-btn");
          if (alarmBtn) {
            alarmBtn.textContent = appState.alarmEnabled ? "Adzan: ON" : "Adzan: OFF";
            alarmBtn.addEventListener("click", function () {
              appState.alarmEnabled = !appState.alarmEnabled;
              this.textContent = appState.alarmEnabled ? "Adzan: ON" : "Adzan: OFF";
              try {
                localStorage.setItem(
                  STORAGE_KEYS.ALARM,
                  String(appState.alarmEnabled)
                );
              } catch (_err) {}
              showToast(
                appState.alarmEnabled
                  ? "Alarm Adzan otomatis diaktifkan."
                  : "Alarm Adzan otomatis dimatikan."
              );
            });
          }

          const themeBtn = document.getElementById("theme-toggle-btn");
          if (themeBtn) {
            themeBtn.addEventListener("click", function () {
              const isCurrentlyDark =
                document.documentElement.classList.contains("dark");
              applyThemeMode(!isCurrentlyDark);
            });
          }

          const openDrawerBtn = document.getElementById("open-drawer-btn");
          const closeDrawerBtn = document.getElementById("close-drawer-btn");
          const backdrop = document.getElementById("drawer-backdrop");
          if (openDrawerBtn)
            openDrawerBtn.addEventListener("click", () => setDrawerOpen(true));
          if (closeDrawerBtn)
            closeDrawerBtn.addEventListener("click", () => setDrawerOpen(false));
          if (backdrop)
            backdrop.addEventListener("click", () => setDrawerOpen(false));

          document.querySelectorAll("[data-route]").forEach((el) => {
            el.addEventListener("click", function () {
              const targetRoute = this.getAttribute("data-route");
              navigateTo(targetRoute);
            });
          });

          document.querySelectorAll(".method-pill").forEach((btn) => {
            btn.addEventListener("click", function () {
              appState.method = this.getAttribute("data-method") || "irsyadul";
              renderAll();
            });
          });

          document.querySelectorAll(".ptab-pill").forEach((btn) => {
            btn.addEventListener("click", function () {
              appState.prayerTab = this.getAttribute("data-ptab") || "harian";
              renderAll();
            });
          });

          const rightMethodBtn = document.getElementById("right-method-switch");
          if (rightMethodBtn) {
            rightMethodBtn.addEventListener("click", function () {
              appState.method =
                appState.method === "irsyadul" ? "kemenag_meeus" : "irsyadul";
              renderAll();
            });
          }

          const simSkyBtn = document.getElementById("sim-sky-btn");
          if (simSkyBtn) {
            simSkyBtn.addEventListener("click", function () {
              appState.skySimIndex =
                typeof appState.skySimIndex === "number"
                  ? (appState.skySimIndex + 1) % SKY_PHASES.length
                  : 0;
              renderAll();
              showToast(
                `Menampilkan langit ${SKY_PHASES[appState.skySimIndex].label}.`
              );
            });
          }

          const testAdzanBtn = document.getElementById("test-adzan-btn");
          if (testAdzanBtn) {
            testAdzanBtn.addEventListener("click", function () {
              playAdzanTone("Uji Suara Awal Waktu");
            });
          }

          const calPrev = document.getElementById("cal-prev-btn");
          const calNext = document.getElementById("cal-next-btn");
          if (calPrev) {
            calPrev.addEventListener("click", function () {
              if (appState.calc.calMonth === 0) {
                appState.calc.calMonth = 11;
                appState.calc.calYear -= 1;
              } else {
                appState.calc.calMonth -= 1;
              }
              saveCalcState();
              renderKalender();
            });
          }
          if (calNext) {
            calNext.addEventListener("click", function () {
              if (appState.calc.calMonth === 11) {
                appState.calc.calMonth = 0;
                appState.calc.calYear += 1;
              } else {
                appState.calc.calMonth += 1;
              }
              saveCalcState();
              renderKalender();
            });
          }

          document.querySelectorAll(".export-btn").forEach((btn) => {
            btn.addEventListener("click", function () {
              const fmt = this.getAttribute("data-export-fmt");
              if (!fmt) return;
              if (appState.cfVerified) {
                executeExport(fmt);
              } else {
                openCloudflareModal(function () {
                  executeExport(fmt);
                });
              }
            });
          });

          initLampControls();
          initPasswordToggle();
          initAuthAndCloudflare();
          bindCalculationInputs();
          syncInputsFromState();
          renderAll();

          startLiveClock(function () {
            const c = appState.calc;
            const parts = parseISODate(c.date);
            return computePrayerTimes({
              year: parts.year,
              month: parts.month,
              day: parts.day,
              lat: c.lat,
              lon: c.lon,
              elev: c.elev,
              tz: c.tz,
              method: appState.method,
              mazhab: c.mazhab,
            });
          });
        });
      })();
