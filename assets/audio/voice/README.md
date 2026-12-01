# Nahrávky detských hlasov

Sem patria nahrávky podľa [docs/nahravky.md](../../../docs/nahravky.md).

- Názov súboru = kľúč z textu, napr. `story_01_a.mp3`, `explore_maria.mp3`.
- Odporúčaný formát: **mp3** (funguje na všetkých telefónoch).
- Po pridaní súborov spusti `node tools/audio-list.mjs` – aktualizuje `list.json`.
- Ak nahrávka chýba, aplikácia prečíta text slovenským hlasom telefónu.

Prevod z telefónu (m4a) na mp3:

    for f in *.m4a; do ffmpeg -i "$f" -ac 1 -b:a 64k "${f%.m4a}.mp3"; done
