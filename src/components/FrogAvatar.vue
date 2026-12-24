<script setup>
defineProps({ mood: { type: String, default: 'idle' } })
</script>

<template>
  <svg class="frog-avatar" viewBox="0 0 160 150" role="img" aria-label="绿色青蛙陪练小蛙">
    <defs>
      <linearGradient id="frogHeadFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7ee79b" />
        <stop offset="1" stop-color="#45c96b" />
      </linearGradient>
      <linearGradient id="frogBodyFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5fd97f" />
        <stop offset="1" stop-color="#32ae57" />
      </linearGradient>
      <linearGradient id="frogBellyFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f4ffe8" />
        <stop offset="1" stop-color="#c4f0ae" />
      </linearGradient>
      <linearGradient id="frogCapFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2f6b4a" />
        <stop offset="1" stop-color="#173c28" />
      </linearGradient>
      <radialGradient id="frogCheekFill" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffb3ab" stop-opacity=".72" />
        <stop offset="1" stop-color="#ffb3ab" stop-opacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="80" cy="138" rx="50" ry="7.5" fill="rgba(24,72,40,.14)" />
    <ellipse cx="40" cy="124" rx="27" ry="14" transform="rotate(-16 40 124)" fill="url(#frogBodyFill)" />
    <ellipse cx="120" cy="124" rx="27" ry="14" transform="rotate(16 120 124)" fill="url(#frogBodyFill)" />
    <ellipse cx="80" cy="103" rx="46" ry="39" fill="url(#frogBodyFill)" />
    <ellipse cx="80" cy="106" rx="30" ry="27" fill="url(#frogBellyFill)" />

    <circle cx="48" cy="45" r="25" fill="url(#frogHeadFill)" />
    <circle cx="112" cy="45" r="25" fill="url(#frogHeadFill)" />
    <ellipse cx="80" cy="75" rx="60" ry="51" fill="url(#frogHeadFill)" />
    <ellipse cx="60" cy="48" rx="27" ry="15" transform="rotate(-16 60 48)" fill="#fff" opacity=".14" />

    <circle class="frog-eye" cx="49" cy="43" r="15" fill="#fff" />
    <circle class="frog-eye" cx="111" cy="43" r="15" fill="#fff" />
    <circle cx="52" cy="46" r="7" fill="#1e3b29" />
    <circle cx="108" cy="46" r="7" fill="#1e3b29" />
    <circle cx="54.4" cy="43.2" r="2.4" fill="#fff" />
    <circle cx="110.4" cy="43.2" r="2.4" fill="#fff" />

    <circle cx="39" cy="81" r="13" fill="url(#frogCheekFill)" />
    <circle cx="121" cy="81" r="13" fill="url(#frogCheekFill)" />
    <circle cx="69" cy="70" r="2" fill="#248a45" opacity=".55" />
    <circle cx="91" cy="70" r="2" fill="#248a45" opacity=".55" />

    <ellipse v-if="mood === 'speaking'" class="frog-mouth-open" cx="80" cy="88" rx="13" ry="9" fill="#285438" />
    <path v-else-if="mood === 'happy'" d="M61 83 Q80 106 100 83 Q80 95 61 83" fill="#285438" />
    <path v-else d="M64 85 Q80 97 96 85" fill="none" stroke="#285438" stroke-width="4" stroke-linecap="round" />

    <g class="frog-cap">
      <path d="M108 22 Q128 30 127 45" fill="none" stroke="#f2c65a" stroke-width="2.4" stroke-linecap="round" />
      <path d="M127 45 L123 54 M127 45 L127 55 M127 45 L131 54" fill="none" stroke="#f2c65a" stroke-width="1.8" stroke-linecap="round" />
      <path d="M63 32 Q80 41 97 32 L96 23 Q80 31 64 23 Z" fill="#2b6242" />
      <path d="M52 24 L80 11 L108 23 L80 35 Z" fill="url(#frogCapFill)" />
      <path d="M52 24 L80 11 L80 14 L56 25 Z" fill="#4d8f68" opacity=".5" />
      <circle cx="80" cy="23" r="2.4" fill="#f2c65a" />
    </g>
  </svg>
</template>

<style>
.frog-avatar { width: 100%; height: auto; overflow: visible; transform-origin: 50% 90%; }
.frog-eye { transform-box: fill-box; transform-origin: center; animation: frog-blink 4.5s infinite; }
.frog-mouth-open { transform-box: fill-box; transform-origin: center; animation: frog-mouth .34s ease-in-out infinite alternate; }
.frog-coach.frog-speaking .frog-avatar { animation: frog-talk .42s ease-in-out infinite alternate; }
.frog-coach.frog-happy .frog-avatar { animation: frog-jump .55s ease-in-out 4; }
.frog-coach.frog-encourage .frog-avatar { animation: frog-shake .42s ease-in-out 5; }
@keyframes frog-blink { 0%, 45%, 49%, 100% { transform: scaleY(1); } 47% { transform: scaleY(.12); } }
@keyframes frog-mouth { to { transform: scaleY(.45) scaleX(1.12); } }
@keyframes frog-talk { to { transform: translateY(-4px) rotate(1.5deg); } }
@keyframes frog-jump { 0%, 100% { transform: translateY(0) scale(1); } 45% { transform: translateY(-24px) scale(1.04); } 65% { transform: translateY(-17px) scale(1.02); } }
@keyframes frog-shake { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }
@media (prefers-reduced-motion: reduce) {
  .frog-eye, .frog-mouth-open, .frog-coach .frog-avatar { animation: none; }
}
</style>
