(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports, require('@obinexusltd/obix-core'), require('@obinexusltd/obix-holo-core')) :
  typeof define === 'function' && define.amd ? define(['exports', '@obinexusltd/obix-core', '@obinexusltd/obix-holo-core'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.OBIXCursor = {}, global.OBIXCore, global.HolographicCore));
})(this, (function (exports, obixCore, obixHoloCore) { 'use strict';

  // import { InputEventDriver } from '@obinexusltd/obix-driver-input-event';
  // import { CanvasEngine } from '@obinexusltd/css-canvas';

  class OBIXCursor extends obixCore.OBIXComponent {
    constructor({ 
      targetElement = document.body,
      holoEnabled = true,
      variant = 'default', // 'default' | 'crosshair' | 'targeting' | 'avatar-linked'
      trackingMode = '2d' // '2d' | '4d' (holographic)
    }) {
      super({ name: 'OBIXCursor' });
      
      this.targetElement = targetElement;
      this.holoEnabled = holoEnabled;
      this.variant = variant;
      this.trackingMode = trackingMode;
      
      // Cursor position in 2D/4D space
      this.position = { x: 0, y: 0, z: 0, w: 0 };
      this.previousPosition = { ...this.position };
      
      // Avatar layer linkage
      this.avatarLinked = false;
      this.avatarPosition = null;
      
      // Input & animation drivers
      this.inputDriver = new InputEventDriver();
      this.canvasEngine = new CanvasEngine();
      
      if (holoEnabled) {
        this.holoCore = new obixHoloCore.HolographicCore({
          coordinateSystem: '4d-torus-topology'
        });
      }
    }

    init() {
      this.state = 'CREATED';
      
      // Render cursor DOM
      this.el = this.render();
      this.targetElement.appendChild(this.el);
      
      // Bind mouse/touch events
      this.inputDriver.on('pointermove', (e) => this.handlePointerMove(e));
      this.inputDriver.on('pointerdown', (e) => this.handlePointerDown(e));
      this.inputDriver.on('pointerup', (e) => this.handlePointerUp(e));
      
      // Register with holographic layer if enabled
      if (this.holoEnabled) {
        this.holoCore.registerCursor(this);
      }
      
      // Log initialization
      this.telemetry?.recordLifecycle('init', { 
        variant: this.variant,
        trackingMode: this.trackingMode,
        holoEnabled: this.holoEnabled 
      });
    }

    render() {
      const container = document.createElement('div');
      container.setAttribute('data-obix-component', 'cursor');
      container.setAttribute('data-variant', this.variant);
      container.setAttribute('aria-hidden', 'true'); // Cursor is non-semantic
      
      // Canvas for holographic cursor rendering
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '2147483647'; // Top layer
      canvas.id = `obix-cursor-${this.variant}`;
      
      // Render cursor based on variant
      this.drawCursor(canvas);
      
      container.appendChild(canvas);
      return container;
    }

    drawCursor(canvas) {
      const ctx = canvas.getContext('2d');
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Design system colors
      const burgundy = '#93032e';
      const amberGold = '#ffc100';
      const prussianBlue = '#001427';
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (this.variant === 'crosshair') {
        // Crosshair targeting reticle (from your image)
        ctx.strokeStyle = amberGold;
        ctx.lineWidth = 2;
        
        // Center circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
        ctx.stroke();
        
        // Crosshair arms
        const armLength = 16;
        ctx.beginPath();
        ctx.moveTo(centerX - armLength, centerY);
        ctx.lineTo(centerX + armLength, centerY);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - armLength);
        ctx.lineTo(centerX, centerY + armLength);
        ctx.stroke();
      } 
      else if (this.variant === 'targeting') {
        // Advanced targeting (for avatar layer)
        ctx.fillStyle = prussianBlue;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Targeting rings
        for (let i = 1; i <= 3; i++) {
          ctx.strokeStyle = amberGold;
          ctx.globalAlpha = 1 - (i / 4);
          ctx.beginPath();
          ctx.arc(centerX, centerY, 10 + (i * 4), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      else {
        // Default arrow cursor
        ctx.fillStyle = burgundy;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + 10, centerY + 14);
        ctx.lineTo(centerX + 6, centerY + 8);
        ctx.closePath();
        ctx.fill();
      }
    }

    handlePointerMove(e) {
      this.previousPosition = { ...this.position };
      
      if (this.trackingMode === '4d' && this.holoEnabled) {
        // 4D holographic tracking via torus topology
        const {x, y, z, w} = this.holoCore.project2Dto4D(e.clientX, e.clientY, {
          depth: e.pressure || 0,
          timestamp: e.timeStamp
        });
        this.position = {x, y, z, w};
      } else {
        // Standard 2D tracking
        this.position = { 
          x: e.clientX, 
          y: e.clientY,
          z: 0,
          w: 0
        };
      }
      
      // Update cursor visual
      this.updateCursorPosition();
      
      // If linked to avatar, update avatar gaze
      if (this.avatarLinked && this.holoCore) {
        this.holoCore.updateAvatarGaze(this.position);
      }
      
      this.telemetry?.recordInteraction('cursor:move', {
        position: this.position,
        trackingMode: this.trackingMode
      });
    }

    handlePointerDown(e) {
      this.el.setAttribute('data-state', 'active');
      this.telemetry?.recordInteraction('cursor:down', { button: e.button });
    }

    handlePointerUp(e) {
      this.el.removeAttribute('data-state');
      this.telemetry?.recordInteraction('cursor:up', { button: e.button });
    }

    updateCursorPosition() {
      const canvas = this.el.querySelector('canvas');
      canvas.style.left = `${this.position.x}px`;
      canvas.style.top = `${this.position.y}px`;
    }

    linkToAvatar(avatar) {
      this.avatarLinked = true;
      this.avatarPosition = avatar.position;
      this.telemetry?.recordLifecycle('avatar:linked', { avatarId: avatar.id });
    }

    update(newProps) {
      Object.assign(this, newProps);
      if (this.el) {
        this.el.replaceWith(this.render());
      }
      this.state = 'UPDATED';
    }

    halt() {
      this.inputDriver.off('pointermove');
      this.inputDriver.off('pointerdown');
      this.inputDriver.off('pointerup');
      this.state = 'HALTED';
    }

    destroy() {
      this.el?.remove();
      this.inputDriver?.destroy();
      this.holoCore?.unregisterCursor(this);
      this.state = 'DESTROYED';
      this.telemetry?.flush();
    }
  }

  exports.OBIXCursor = OBIXCursor;

}));
