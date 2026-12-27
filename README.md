<p align="center"><img src="icon.png" alt="T1: Kenet" width="120"></p>

<h1 align="center">T1: Kenet</h1>

<p align="center">
  <b>A falling-block puzzle you play like a qualifying lap.</b><br>
  <i>Sıralama turu gibi oynanan bir blok bulmaca oyunu.</i>
</p>

<p align="center"><a href="#english">English</a> · <a href="#türkçe">Türkçe</a></p>

<p align="center">
  <img src="docs/giris.png" width="230" alt="Giriş ekranı">
  <img src="docs/yavas.png" width="230" alt="Birinci sektör, yavaş bölüm">
  <img src="docs/cok-hizli.png" width="230" alt="Üçüncü sektör, çok hızlı bölüm">
</p>

> **Work in progress / Deneme sürümü.** The game was rewritten from scratch. Oyun baştan yazıldı. The previous version / Önceki sürüm: [1236cf2](https://github.com/pekalkan/kenet/tree/1236cf254768d74028094cdd248eff0f056670b9)

---

## English

Five red lights come on, go out, and the pieces start falling. Clear lines to drive around the track in the background and beat your own sector times.

### How it works

- **1 lap = 30 lines = 3 sectors.** The clock starts after a 5-line warm-up.
- **Sector colours:** purple is your all-time record, green is your best today, yellow is slower than both.
- **Speed follows the music.** Every track has its own song. Pieces fall in time with its beat, and the pace changes every sector, up or down, together with the music. `›` slow, `››` fast, `›››` very fast.
- **Every lap is its own track,** with its own pace and its own record. There are two so far.
- **Live gap** to your record on every line, and an **ideal lap** built from your best sectors.
- **Neutral gear** ("Boş vites") fills up over 20 lines, once per lap. Pieces hang still and the clock runs at half speed for about 11 seconds. Full lines pile up at the bottom, then all clear at once. A sector touched by neutral gear is marked and kept out of sector records and the ideal lap; the lap record still counts.
- **T-spins, quads, combos, back-to-backs and perfect clears** are called out as you play.
- **Works offline.** No internet permission, no ads, no accounts, no tracking. The interface is in Turkish.

### Controls

| Action | Touch | Gamepad | Keyboard |
|---|---|---|---|
| Move | Drag left / right | D-pad or stick ← → | ← → |
| Rotate right | Tap right half | B / Y | ↑ or X |
| Rotate left | Tap left half | A / X | Z |
| Rotate 180° |  | LT | A |
| Soft drop | Drag down slowly | D-pad ↓ | ↓ |
| Hard drop | Flick down | D-pad ↑ | Space |
| Hold | Flick up | LB / RB | C |
| Neutral gear | Two fingers, or the button | RT | V |
| Pause | "Dur" | Start | P |

### Build

Requires Android 7.0 or newer to play. With JDK 17 and the Android SDK (platform 34) installed:

```bash
./gradlew assembleRelease
```

The APK lands in `app/build/outputs/apk/release/`. It is signed with a debug key and installs next to the old Kenet as a separate app. Run the rule tests with `node test/core.test.js`.

**Music is not in this repository,** so a build made from it plays only the move and car sounds.

### Under the hood

The game is plain JavaScript and WebGL2 in `app/src/main/assets`, wrapped in a thin Android WebView.

| File | Job |
|---|---|
| `core.js` | Rules, speed, lap and sector times |
| `scene.js`, `shaders.js` | Drawing |
| `ses.js` | Per-track songs, sections and move sounds |
| `motor.js` | Synthesised car sounds |
| `game.js` | Screens, touch, keyboard and gamepad |

### Credits

Designed and developed by **GNS**. AI tools were used as a coding assistant. Typeface: [Sora](https://github.com/sora-xor/sora-font), under the [SIL Open Font License](app/src/main/assets/fonts/OFL.txt).

### About this project

A non-commercial hobby project. It is an independent work in the falling-block puzzle genre and is not affiliated with, endorsed by, or connected to any other game, racing series, company or trademark holder.

### License

Code: [MIT](LICENSE)

---

## Türkçe

Beş kırmızı ışık yanar, söner ve taşlar düşmeye başlar. Satır sildikçe arkadaki pistte ilerler, kendi sektör zamanlarını geçmeye çalışırsın.

### Nasıl işliyor

- **1 tur = 30 satır = 3 sektör.** Süre, 5 satırlık ısınmadan sonra başlar.
- **Sektör renkleri:** mor tüm zamanların rekoru, yeşil bugünkü en iyin, sarı ikisinden de yavaş.
- **Hız müziği izler.** Her pistin kendi şarkısı var. Taşlar şarkının vuruşuna göre düşer; hız her sektörde müzikle birlikte artar ya da azalır. `›` yavaş, `››` hızlı, `›››` çok hızlı.
- **Her tur ayrı bir pisttir;** temposu da rekoru da kendine aittir. Şimdilik iki pist var.
- Her satırda rekoruna **canlı fark**, en iyi sektörlerinden hesaplanan **ideal tur**.
- **Boş vites** 20 satırda dolar, turda bir kez kullanılır. Yaklaşık 11 saniye boyunca taşlar asılı kalır, saat yarı hızda akar. Dolan satırlar altta birikir ve hep birden gider. Boş vitesli sektör işaretlenir, sektör rekoruna ve ideal tura girmez; tur rekoru geçerlidir.
- **T-spin, dörtlü, kombo, arka arkaya zor hamle ve tam temizlik** ekranda yazar.
- **İnternetsiz çalışır.** İnternet izni, reklam, hesap ve takip yok.

### Kontroller

| Hareket | Dokunmatik | Oyun kolu | Klavye |
|---|---|---|---|
| Taşı | Sağa / sola sürükle | Yön tuşu ya da çubuk ← → | ← → |
| Sağa döndür | Sağ yarıya dokun | B / Y | ↑ ya da X |
| Sola döndür | Sol yarıya dokun | A / X | Z |
| 180° döndür |  | LT | A |
| Yavaş indir | Yavaşça aşağı çek | Yön tuşu ↓ | ↓ |
| Hemen bırak | Hızlıca aşağı kaydır | Yön tuşu ↑ | Boşluk |
| Sakla | Hızlıca yukarı kaydır | LB / RB | C |
| Boş vites | İki parmak ya da düğme | RT | V |
| Durdur | "Dur" | Start | P |

### Derleme

Oynamak için Android 7.0 veya üstü gerekir. JDK 17 ve Android SDK (platform 34) kuruluyken:

```bash
./gradlew assembleRelease
```

APK `app/build/outputs/apk/release/` klasörüne çıkar. Deneme anahtarıyla imzalanır ve eski Kenet'in yanına ayrı uygulama olarak kurulur. Kural testleri: `node test/core.test.js`

**Müzik bu depoda yok;** buradan derlenen oyunda yalnız hamle ve araba sesleri çalar.

### Kodun yapısı

Oyun `app/src/main/assets` içinde düz JavaScript ve WebGL2 ile yazıldı; Android tarafı ince bir WebView kabuğudur.

| Dosya | İşi |
|---|---|
| `core.js` | Kurallar, hız, tur ve sektör zamanları |
| `scene.js`, `shaders.js` | Çizim |
| `ses.js` | Pist şarkıları, bölümler ve hamle sesleri |
| `motor.js` | Synth ile üretilen araba sesleri |
| `game.js` | Ekranlar, dokunmatik, klavye ve oyun kolu |

### Emeği geçenler

Tasarım ve geliştirme: **GNS**. Kodlamada yapay zekâ araçlarından yardım alındı. Yazı tipi: [Sora](https://github.com/sora-xor/sora-font), [SIL Open Font License](app/src/main/assets/fonts/OFL.txt) ile.

### Bu proje hakkında

Kâr amacı gütmeyen bir hobi projesi. Düşen blok bulmaca türünde bağımsız bir çalışmadır; başka hiçbir oyun, yarış serisi, şirket ya da marka sahibiyle bağlantılı değildir.

### Lisans

Kod: [MIT](LICENSE)
