<p align="center"><img src="icon.png" alt="T1: Kenet" width="120"></p>

<h1 align="center">T1: Kenet</h1>

<p align="center">
  <b>A falling-block puzzle you play like a qualifying lap.</b><br>
  <i>Sıralama turu gibi oynanan bir blok bulmaca oyunu.</i>
</p>

<p align="center">🎮 <b>Best played with a gamepad.</b> · <i>Gamepad ile oynanması önerilir.</i></p>

<p align="center"><a href="#english">English</a> · <a href="#türkçe">Türkçe</a></p>

<p align="center">
  <img src="docs/giris.png" width="230" alt="Giriş ekranı">
  <img src="docs/oyun.png" width="230" alt="Oyun, geçilen yol yeşil">
  <img src="docs/bitti.png" width="230" alt="Bitiş ekranı">
</p>

<p align="center"><a href="https://github.com/pekalkan/kenet/releases/tag/v2.0-deneme18"><b>⬇ Download the APK / APK'yı indir</b></a></p>

<p align="center">
  <a href="https://github.com/pekalkan/kenet/releases/download/v2.0-deneme18/T1-Kenet-Fragman.mp4"><img src="docs/fragman.jpg" width="700" alt="Trailer / Fragman"></a><br>
  <i>▶ Trailer / Fragman (47 s, 59 MB, AI-generated footage / yapay zekâ ile üretilmiş görüntüler)</i>
</p>

> **Work in progress / Deneme sürümü.** The game was rewritten from scratch. Oyun baştan yazıldı. The previous version / Önceki sürüm: [1236cf2](https://github.com/pekalkan/kenet/tree/1236cf254768d74028094cdd248eff0f056670b9)

---

## English

Five red lights come on, go out, and the pieces start falling. **The goal: clear 60 lines as fast as you can.** Every line moves you along the track in the background, and the road behind you turns green.

### How it works

- **One stage = 2 laps = 60 lines,** about 3 to 4 minutes. A lap is 30 lines in 3 sectors. The clock starts after a 5-line warm-up. If the stack reaches the top, the stage is left unfinished.
- **Purple means a record.** It is the only colour you need to learn.
- **Speed follows the music.** Pieces fall in time with its beat, and the pace changes every sector, up or down, together with the music. `›` slow, `››` fast, `›››` very fast.
- **Each lap is its own track,** with its own pace.
- **Three stages, each with its own track, colour and pace:** Sahil (Coast), Yağmur (Rain) and Çöl (Desert). Pick one with the arrows on the title screen. They get harder in that order, and each keeps its own record. Every lap has its own song, six in all.
- **At the finish** the remaining pieces line up into a waving chequered flag and the car drives a victory lap. A record turns the track, the time and the flag purple. The screen shows your total time, the gap to your record and both laps. An **ideal time** built from your best sectors appears when it beats your record.
- **Full Charge** ("Tam Şarj") is a battery that fills as you clear lines, and bigger clears fill it faster: 1, 3, 5 and 8 units for a single, double, triple and quad, twice that for T-spins, 24 to fill. A chime and a pulsing board frame tell you it is ready, and you can use it every time it fills. For about 14 seconds pieces hang still and the clock runs at half speed. Every clear puts a little back into the battery: 0.3, 0.7, 1.2 and 1.8 seconds for a single, double, triple and quad, twice that for T-spins. Electricity runs along the track behind the car, the music sinks and opens up with every full line, the board frame counts down, and all the lines burst together on the beat. A sector touched by Full Charge is marked and kept out of sector records and the ideal time; lap and stage records still count.
- **T-spins, quads, combos, back-to-backs and perfect clears** are shown for a moment in the top bar, never over the board.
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
| Full Charge | Two fingers, or the button | RT | V |
| Pause | "Dur" | Start | P |

### Build

Requires Android 7.0 or newer to play. With JDK 17 and the Android SDK (platform 34) installed:

```bash
./gradlew assembleRelease
```

The APK lands in `app/build/outputs/apk/release/`. It is signed with a debug key and installs next to the old Kenet as a separate app. Run the rule tests with `node test/core.test.js`.

The build includes the music.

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

Designed and developed by **GNS**. AI tools were used as a coding assistant. The music was generated with Google Flow Music ([details](docs/MUSIC.md)); the trailer uses AI-generated footage made with Google Flow. Typeface: [Sora](https://github.com/sora-xor/sora-font), under the [SIL Open Font License](app/src/main/assets/fonts/OFL.txt).

### About this project

A non-commercial hobby project. It is an independent work in the falling-block puzzle genre and is not affiliated with, endorsed by, or connected to any other game, racing series, company or trademark holder.

### License

Code: [MIT](LICENSE). The music and the trailer are not covered by it, see [MUSIC.md](docs/MUSIC.md).

---

## Türkçe

Beş kırmızı ışık yanar, söner ve taşlar düşmeye başlar. **Amaç: 60 satırı en kısa sürede silmek.** Her satır seni arkadaki pistte ilerletir, geçtiğin yol yeşile döner.

### Nasıl işliyor

- **Bir bölüm = 2 tur = 60 satır,** yaklaşık 3-4 dakika. Bir tur 30 satır ve 3 sektördür. Süre, 5 satırlık ısınmadan sonra başlar. Yığın tepeye ulaşırsa bölüm yarım kalır.
- **Mor, rekor demektir.** Öğrenmen gereken tek renk bu.
- **Hız müziği izler.** Taşlar şarkının vuruşuna göre düşer; hız her sektörde müzikle birlikte artar ya da azalır. `›` yavaş, `››` hızlı, `›››` çok hızlı.
- **Her tur ayrı bir pisttir;** temposu kendine aittir.
- **Üç bölüm var; her birinin pisti, rengi ve temposu ayrı:** Sahil, Yağmur ve Çöl. Ana ekrandaki oklarla seçilir, bu sırayla zorlaşır ve her biri kendi rekorunu tutar. Her turun kendi şarkısı var, toplam altı.
- **Bitişte** kalan taşlar dizilip dalgalanan bir damalı bayrak olur, araba zafer turu atar. Rekorda pist, süre ve bayrak mora döner. Ekran toplam süreni, rekorunla farkını ve iki turunu gösterir. En iyi sektörlerinden hesaplanan **ideal süre**, rekorundan iyiyse görünür.
- **Tam Şarj** satır sildikçe dolan bir pildir, çoklu satır daha hızlı doldurur: tekli 1, ikili 3, üçlü 5, dörtlü 8 birim, T-spin iki katı; 24 birimde dolar. Dolunca bir ses çalar ve tahtanın çerçevesi yanıp söner; her dolduğunda kullanılabilir. Yaklaşık 14 saniye boyunca taşlar asılı kalır, saat yarı hızda akar. Silinen her satır pili azıcık doldurup süreyi uzatır: tekli 0,3, ikili 0,7, üçlü 1,2, dörtlü 1,8 saniye, T-spin iki katı. Pistte arabanın arkasından elektrik akar, müzik derine iner, her dolan satırda biraz açılır; tahtanın çerçevesi geri sayar, sonunda bütün satırlar vuruşla birlikte patlar. Tam Şarj'ın değdiği sektör işaretlenir, sektör rekoruna ve ideal süreye girmez; tur ve bölüm rekoru geçerlidir.
- **T-spin, dörtlü, kombo, arka arkaya zor hamle ve tam temizlik** üst satırda bir an görünür; tahtanın üstüne yazı çıkmaz.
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
| Tam Şarj | İki parmak ya da düğme | RT | V |
| Durdur | "Dur" | Start | P |

### Derleme

Oynamak için Android 7.0 veya üstü gerekir. JDK 17 ve Android SDK (platform 34) kuruluyken:

```bash
./gradlew assembleRelease
```

APK `app/build/outputs/apk/release/` klasörüne çıkar. Deneme anahtarıyla imzalanır ve eski Kenet'in yanına ayrı uygulama olarak kurulur. Kural testleri: `node test/core.test.js`

Derlenen oyun müziği de içerir.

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

Tasarım ve geliştirme: **GNS**. Kodlamada yapay zekâ araçlarından yardım alındı. Müzikler Google Flow Music ile üretildi ([ayrıntı](docs/MUSIC.md)); fragmandaki çekimler Google Flow ile üretilmiş yapay zekâ görüntüleridir. Yazı tipi: [Sora](https://github.com/sora-xor/sora-font), [SIL Open Font License](app/src/main/assets/fonts/OFL.txt) ile.

### Bu proje hakkında

Kâr amacı gütmeyen bir hobi projesi. Düşen blok bulmaca türünde bağımsız bir çalışmadır; başka hiçbir oyun, yarış serisi, şirket ya da marka sahibiyle bağlantılı değildir.

### Lisans

Kod: [MIT](LICENSE). Müzik ve fragman bu lisansa dahil değildir, bkz. [MUSIC.md](docs/MUSIC.md).
