import router from '@system.router';
import sensor from '@system.sensor';
import vibrator from '@system.vibrator';
import {
  getRelativeQiblaAngle,
  isQiblaAligned,
  t
} from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings } from '../../common/settings-store.js';
import { resolveLocationContext } from '../../common/watch-context.js';

const CANVAS_SIZE = 300;
const CENTER = 150;
const TICK_OUTER = 136;
const KAABA_RADIUS = 108;
const KAABA_BADGE_HALF = 21;
const INNER_RING_RADIUS = 74;
const DEG_TO_RAD = Math.PI / 180;

export default {
  data: {
    settings: { ...DEFAULT_SETTINGS },
    title: 'Qibla',
    cityName: 'Algiers',
    qiblaDeg: 105,
    degText: '105°',
    heading: 0,
    compassAvailable: true,
    statusText: 'Rotate watch',
    statusColor: '#34d3c3',
    kaabaLeft: 233,
    kaabaTop: 157,
    lastDrawnHeading: -999,
    lastDrawTs: 0,
    wasAligned: false,
    drawTimerId: null
  },

  onInit() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.syncHeader();
    });
  },

  onReady() {
    this.drawCompass();
  },

  onShow() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.syncHeader();
      this.startCompass();
      this.drawTimerId = setTimeout(() => {
        this.drawCompass();
      }, 60);
    });
  },

  onHide() {
    this.stopCompass();
  },

  onDestroy() {
    this.stopCompass();
  },

  syncHeader() {
    const s = this.settings;
    const { cityName, qiblaDeg } = resolveLocationContext(s);
    this.cityName = cityName;
    this.qiblaDeg = qiblaDeg;
    this.degText = `${qiblaDeg}°`;
    this.title = t(s.locale, 'qibla');
    this.updateKaabaPosition(getRelativeQiblaAngle(qiblaDeg, this.heading));
    this.updateStatusText(false);
  },

  updateKaabaPosition(relDeg) {
    const rad = relDeg * DEG_TO_RAD;
    const cx = CENTER + KAABA_RADIUS * Math.sin(rad);
    const cy = CENTER - KAABA_RADIUS * Math.cos(rad);
    this.kaabaLeft = Math.round(cx - KAABA_BADGE_HALF);
    this.kaabaTop = Math.round(cy - KAABA_BADGE_HALF);
  },

  updateStatusText(aligned) {
    const loc = this.settings.locale;
    if (!this.compassAvailable) {
      this.statusText = t(loc, 'compassFallback');
      this.statusColor = '#34d3c3';
      return;
    }
    if (aligned) {
      this.statusText = t(loc, 'qiblaAligned');
      this.statusColor = '#22c55e';
    } else {
      this.statusText = t(loc, 'rotateWatch');
      this.statusColor = '#34d3c3';
    }
  },

  startCompass() {
    this.stopCompass();
    try {
      sensor.subscribeCompass({
        success: (data) => {
          this.compassAvailable = true;
          const nextHeading =
            typeof data.direction === 'number' ? data.direction : 0;
          const nowTs = Date.now();
          if (
            Math.abs(nextHeading - this.lastDrawnHeading) < 2 ||
            nowTs - this.lastDrawTs < 120
          ) {
            return;
          }
          this.heading = nextHeading;
          this.lastDrawnHeading = nextHeading;
          this.lastDrawTs = nowTs;
          this.drawCompass();
        },
        fail: () => {
          this.compassAvailable = false;
          this.heading = 0;
          this.updateStatusText(false);
          this.drawCompass();
        }
      });
    } catch (err) {
      this.compassAvailable = false;
      this.heading = 0;
      this.updateStatusText(false);
      this.drawCompass();
    }
  },

  stopCompass() {
    if (this.drawTimerId !== null) {
      clearTimeout(this.drawTimerId);
      this.drawTimerId = null;
    }
    try {
      sensor.unsubscribeCompass();
    } catch (err) {
      // Ignore if sensor was not subscribed
    }
  },

  drawCompass() {
    const relDeg = getRelativeQiblaAngle(this.qiblaDeg, this.heading);
    this.updateKaabaPosition(relDeg);

    const aligned =
      this.compassAvailable &&
      isQiblaAligned(this.qiblaDeg, this.heading, 5);
    this.updateStatusText(aligned);

    if (aligned && !this.wasAligned && this.settings.vibrationEnabled) {
      try {
        vibrator.vibrate({ mode: 'short' });
      } catch (err) {
        // Ignore on previewer/simulator without vibrator
      }
    }
    this.wasAligned = aligned;

    const el = this.$refs && this.$refs.compassCanvas;
    if (!el || typeof el.getContext !== 'function') {
      return;
    }
    const ctx = el.getContext('2d');
    if (!ctx) {
      return;
    }

    const accent = aligned ? '#22c55e' : '#34d3c3';
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Subtle inner reference circle behind native degree readout
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, INNER_RING_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#0c1114';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#1f2930';
    ctx.stroke();

    // 60 fine bezel ticks rotated by -heading
    for (let deg = 0; deg < 360; deg += 6) {
      const rad = (deg - this.heading) * DEG_TO_RAD;
      const isMajor = deg % 30 === 0;
      const innerR = isMajor ? TICK_OUTER - 11 : TICK_OUTER - 5;
      const x1 = CENTER + TICK_OUTER * Math.sin(rad);
      const y1 = CENTER - TICK_OUTER * Math.cos(rad);
      const x2 = CENTER + innerR * Math.sin(rad);
      const y2 = CENTER - innerR * Math.cos(rad);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.strokeStyle = isMajor ? '#64748b' : '#262d31';
      ctx.stroke();
    }

    // Bold red North triangle at 0° - heading
    const northRad = -this.heading * DEG_TO_RAD;
    const nTipX = CENTER + (TICK_OUTER + 4) * Math.sin(northRad);
    const nTipY = CENTER - (TICK_OUTER + 4) * Math.cos(northRad);
    const nBaseR = TICK_OUTER - 9;
    const nSideOffset = 0.055;
    const nL_X = CENTER + nBaseR * Math.sin(northRad - nSideOffset);
    const nL_Y = CENTER - nBaseR * Math.cos(northRad - nSideOffset);
    const nR_X = CENTER + nBaseR * Math.sin(northRad + nSideOffset);
    const nR_Y = CENTER - nBaseR * Math.cos(northRad + nSideOffset);
    ctx.beginPath();
    ctx.moveTo(nTipX, nTipY);
    ctx.lineTo(nL_X, nL_Y);
    ctx.lineTo(nR_X, nR_Y);
    ctx.closePath();
    ctx.fillStyle = '#ef4444';
    ctx.fill();

    // Luminous turn-guidance arc along rim from 12 o'clock (-90°) to Qibla angle
    const startArc = -Math.PI / 2;
    const endArc = (relDeg - 90) * DEG_TO_RAD;
    if (Math.abs(relDeg) > 2) {
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, KAABA_RADIUS, startArc, endArc, relDeg < 0);
      ctx.lineWidth = 3;
      ctx.strokeStyle = accent;
      ctx.stroke();
    }

    // Top 12 o'clock white reference triangle pointer (watch facing direction)
    ctx.beginPath();
    ctx.moveTo(CENTER, CENTER - KAABA_RADIUS + 8);
    ctx.lineTo(CENTER - 7, CENTER - KAABA_RADIUS - 5);
    ctx.lineTo(CENTER + 7, CENTER - KAABA_RADIUS - 5);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Sleek radial chevron on inner ring pointing toward Kaaba badge
    const qRad = relDeg * DEG_TO_RAD;
    const pTipX = CENTER + (INNER_RING_RADIUS + 14) * Math.sin(qRad);
    const pTipY = CENTER - (INNER_RING_RADIUS + 14) * Math.cos(qRad);
    const pBaseX1 = CENTER + (INNER_RING_RADIUS + 2) * Math.sin(qRad - 0.11);
    const pBaseY1 = CENTER - (INNER_RING_RADIUS + 2) * Math.cos(qRad - 0.11);
    const pBaseX2 = CENTER + (INNER_RING_RADIUS + 2) * Math.sin(qRad + 0.11);
    const pBaseY2 = CENTER - (INNER_RING_RADIUS + 2) * Math.cos(qRad + 0.11);

    ctx.beginPath();
    ctx.moveTo(pTipX, pTipY);
    ctx.lineTo(pBaseX1, pBaseY1);
    ctx.lineTo(pBaseX2, pBaseY2);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();
  },

  handleSwipe(event) {
    if (event.direction === 'right') {
      this.goHome();
    }
  },

  goHome() {
    router.replace({ uri: 'pages/index/index' });
  }
};
