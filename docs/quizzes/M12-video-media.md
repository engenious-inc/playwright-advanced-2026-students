# M12 quiz — Video & media testing

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What does `HTMLMediaElement.readyState` tell you?

- A. The video's pixel state
- B. How much of the media is loaded and playable
- C. The DRM status
- D. The codec

**2.** `page.clock` is useful for video testing because:

- A. It speeds up tests
- B. It lets ad-countdowns and license-expiry timers advance deterministically
- C. It records frames
- D. It bypasses DRM

**3.** `requestVideoFrameCallback` gives:

- A. Frame-level timestamps for true frame-accurate assertions
- B. The audio waveform
- C. CDN trace data
- D. The DRM token

**4.** Ad overlay detection on canvas-rendered ads requires:

- A. DOM assertions
- B. Tier 3 vision-tier comparison against baseline image
- C. Network mocking
- D. Trace Viewer

**5.** Why is `page.clock` invasive?

- A. It slows playback
- B. Installing it can break analytics pings and other clock-dependent code in the page
- C. It requires reCAPTCHA
- D. It only works in Chromium

<details>
<summary>Answers</summary>

1. **B** — How much of the media is loaded and playable
2. **B** — It lets ad-countdowns and license-expiry timers advance deterministically
3. **A** — Frame-level timestamps for true frame-accurate assertions
4. **B** — Tier 3 vision-tier comparison against baseline image
5. **B** — Installing it can break analytics pings and other clock-dependent code in the page

</details>

Discuss it in the `#m12-video-media` thread on Discord.
