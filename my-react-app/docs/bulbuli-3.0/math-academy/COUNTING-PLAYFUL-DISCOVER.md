# Count the Apples — playful Discover layout

Baseline `206f5d6f2c73cb2caee1398d158265a8627baadc`. Open **Math Academy → Foundation Explorer → Counting and Comparing → Count the Apples**, or visit `/math?lesson=counting`.

Discover places the instruction and amber narration control beside a larger mint activity panel on wide screens. On phones, the instruction, narration, numbered apples, total, and Continue button stack in reading order. The existing progress strip has rounded markers in this lesson. The stylized apples use the existing local SVG, with ordinal labels visible only in Discover. Practice collections still rely on the learner to count them.

The new presentation is scoped to Count the Apples. Existing narration, drag and keyboard controls, conservation activity, practice stages and tab-local completion remain in use.

## Validation
Full suite: 796 passed, zero failed and one existing TODO. Lint, production build, bundle isolation and whitespace checks passed.

Local Chromium checked Discover at 360, 390, 768 and 1,440 pixels in English and Bangla and both themes. It verified the three ordinal labels, desktop and mobile layout, and the 44-pixel narration control. Regression checks covered speech dispatch, drag, keyboard, touch emulation, rearrangement, guided hints, independent feedback, stars, and resume. Narration dispatch was tested with a browser stub. Actual voice quality, physical devices, manual screen-reader use, and hosted visual acceptance remain pending.

## Performance

Production builds used the same workspace and lockfile. Per-file gzip uses level 6 and a zero timestamp.

| Payload | Before raw bytes | After raw bytes | Before gzip bytes | After gzip bytes |
|---|---:|---:|---:|---:|
| Arcade entry JS and CSS | 733,182 | 733,182 | 204,219 | 204,215 |
| Counting entry and counting-specific shared assets | 15,250 | 18,296 | 5,770 | 6,682 |
| Total production output | 8,023,212 | 8,026,258 | | |

The counting assets grew by 912 gzip bytes and remain lazy. The build inventory stays at 206 files.
