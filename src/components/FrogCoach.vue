<script setup>
import { coachState } from '../stores/coach'
import FrogAvatar from './FrogAvatar.vue'
</script>

<template>
  <div class="frog-coach" :class="`frog-${coachState.mood}`">
    <div class="coach-bubble" role="status" aria-live="polite">
      <span class="coach-bubble-label"><i />小蛙陪你学</span>
      <p>{{ coachState.message }}</p>
    </div>
    <FrogAvatar :mood="coachState.mood" />
  </div>
</template>

<style>
.frog-coach {
  position: fixed;
  right: 24px;
  bottom: 22px;
  z-index: 45;
  width: 142px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  pointer-events: none;
}
.frog-coach::before {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 2px;
  height: 54px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(34, 197, 94, .14), rgba(34, 197, 94, 0) 72%);
  filter: blur(2px);
}
.coach-bubble {
  position: relative;
  z-index: 1;
  width: 198px;
  margin-right: 2px;
  margin-bottom: 8px;
  padding: 11px 14px 12px;
  border: 1px solid #dfead9;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 28px -14px rgba(26, 70, 38, .38), 0 2px 6px rgba(26, 70, 38, .05);
}
.coach-bubble::after {
  content: '';
  position: absolute;
  right: 58px;
  bottom: -6px;
  width: 11px;
  height: 11px;
  border-right: 1px solid #dfead9;
  border-bottom: 1px solid #dfead9;
  background: #fff;
  transform: rotate(45deg);
}
.coach-bubble-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #278545;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .4px;
}
.coach-bubble-label i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34c25c;
  box-shadow: 0 0 0 3px rgba(52, 194, 92, .15);
}
.coach-bubble p {
  margin: 5px 0 0;
  color: #53685a;
  font-size: 12px;
  line-height: 1.62;
  letter-spacing: .1px;
}
.frog-coach .frog-avatar {
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 8px 10px rgba(24, 74, 40, .16));
}
.frog-coach.frog-idle .frog-avatar { animation: frog-breathe 3.8s ease-in-out infinite; }
@keyframes frog-breathe {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-2px) scale(1.012); }
}
@media (max-width: 860px) {
  .frog-coach { right: 10px; bottom: 80px; width: 94px; }
  .coach-bubble { width: 152px; margin-bottom: 6px; padding: 8px 11px 9px; }
  .coach-bubble::after { right: 30px; }
  .coach-bubble-label { font-size: 9px; }
  .coach-bubble p { margin-top: 4px; font-size: 11px; line-height: 1.55; }
}
@media (max-width: 420px) {
  .coach-bubble { width: 144px; }
  .coach-bubble::after { right: 26px; }
}
@media (prefers-reduced-motion: reduce) {
  .frog-coach.frog-idle .frog-avatar { animation: none; }
}
</style>
