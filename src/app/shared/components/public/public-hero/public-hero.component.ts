import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../icon/icon.component';

export type PublicHeroVariant =
  | 'home'
  | 'doctors'
  | 'services'
  | 'about'
  | 'faq'
  | 'contact'
  | 'blogs'
  | 'minimal';

export interface PublicHeroStat {
  value: string;
  label: string;
}

export interface PublicHeroHighlight {
  icon: string;
  text: string;
}

export interface PublicHeroInfoCard {
  icon: string;
  title: string;
  subtitle: string;
}

@Component({
  selector: 'app-public-hero',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <section
      [class]="'ui-public-hero ui-public-hero-' + variant"
      [class.ui-public-hero-compact]="compact"
      [class.ui-public-hero-has-art]="showArt"
    >
      <div class="ui-public-hero-bg" aria-hidden="true">
        <div class="ui-hero-layer ui-hero-layer-mesh"></div>
        <div class="ui-hero-layer ui-hero-layer-beams"></div>
        <div class="ui-hero-layer ui-hero-layer-grain"></div>
        <div class="ui-hero-layer ui-hero-layer-vignette"></div>
        @switch (variant) {
          @case ('home') {
            <div class="ui-hero-fx ui-hero-fx-spark ui-hero-fx-spark-1"></div>
            <div class="ui-hero-fx ui-hero-fx-spark ui-hero-fx-spark-2"></div>
            <div class="ui-hero-fx ui-hero-fx-arc ui-hero-fx-arc-home"></div>
          }
          @case ('doctors') {
            <div class="ui-hero-fx ui-hero-fx-scanline"></div>
            <div class="ui-hero-fx ui-hero-fx-arc ui-hero-fx-arc-doctors"></div>
          }
          @case ('services') {
            <div class="ui-hero-fx ui-hero-fx-flow"></div>
          }
          @case ('about') {
            <div class="ui-hero-fx ui-hero-fx-horizon"></div>
          }
          @case ('faq') {
            <div class="ui-hero-fx ui-hero-fx-orbs-soft"></div>
          }
          @case ('contact') {
            <div class="ui-hero-fx ui-hero-fx-pulse-ring"></div>
          }
          @case ('blogs') {
            <div class="ui-hero-fx ui-hero-fx-page-glow"></div>
          }
        }
      </div>

      <div class="ui-hero-curve" aria-hidden="true"></div>

      <div class="ui-public-container ui-public-hero-container">
        <div class="ui-public-hero-shell">
          <div class="ui-public-hero-main">
            @if (backLink) {
              <a [routerLink]="backLink" class="ui-public-hero-back">
                <app-icon name="arrow-left" [size]="16" /> {{ backLabel }}
              </a>
            }

            <ng-content select="[heroPrefix]" />

            @if (badge || kicker) {
              <div class="ui-public-hero-eyebrow">
                @if (badge) {
                  <span class="ui-public-hero-badge">
                    <span class="ui-public-hero-badge-dot"></span>
                    {{ badge }}
                  </span>
                }
                @if (kicker) {
                  <span class="ui-public-hero-kicker">{{ kicker }}</span>
                }
              </div>
            }

            @if (title) {
              <h1 class="ui-public-hero-title">
                <span class="ui-public-hero-title-text">{{ title }}</span>
                <span class="ui-public-hero-title-rule" aria-hidden="true"></span>
              </h1>
            }

            @if (lead) {
              <p class="ui-public-hero-lead">{{ lead }}</p>
            }

            <ng-content />

            @if (highlights.length) {
              <ul class="ui-public-hero-highlights">
                @for (item of highlights; track item.text; let i = $index) {
                  <li [style.animation-delay.ms]="i * 80">
                    <span class="ui-public-hero-highlight-icon">
                      <app-icon [name]="item.icon" [size]="14" className="ui-icon-accent" />
                    </span>
                    {{ item.text }}
                  </li>
                }
              </ul>
            }

            @if (infoCards.length) {
              <div class="ui-public-hero-info">
                @for (card of infoCards; track card.title; let i = $index) {
                  <article class="group ui-public-hero-info-card" [style.animation-delay.ms]="120 + i * 100">
                    <span class="ui-public-hero-info-icon">
                      <app-icon [name]="card.icon" [size]="20" className="ui-icon-accent" />
                    </span>
                    <div>
                      <p class="ui-public-hero-info-title">{{ card.title }}</p>
                      <p class="ui-public-hero-info-sub">{{ card.subtitle }}</p>
                    </div>
                  </article>
                }
              </div>
            }
          </div>

          @if (showArt) {
            <div class="ui-public-hero-art" [class]="'ui-public-hero-art-' + variant">
              @switch (variant) {
                  @case ('home') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="200" cy="200" r="140" class="ui-hero-svg-ring ui-hero-svg-ring-1" />
                      <circle cx="200" cy="200" r="100" class="ui-hero-svg-ring ui-hero-svg-ring-2" />
                      <circle cx="200" cy="200" r="60" class="ui-hero-svg-ring ui-hero-svg-ring-3" />
                      <circle cx="200" cy="200" r="28" class="ui-hero-svg-core" />
                      <path
                        d="M40 210 L80 210 L95 170 L110 250 L125 190 L140 210 L360 210"
                        class="ui-hero-svg-pulse"
                      />
                      <circle cx="120" cy="90" r="6" class="ui-hero-svg-node" />
                      <circle cx="290" cy="75" r="5" class="ui-hero-svg-node ui-hero-svg-node-delay" />
                      <circle cx="320" cy="280" r="7" class="ui-hero-svg-node ui-hero-svg-node-delay-2" />
                      <circle cx="85" cy="300" r="5" class="ui-hero-svg-node ui-hero-svg-node-delay-3" />
                    </svg>
                  }
                  @case ('doctors') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="60" y="60" width="280" height="280" rx="24" class="ui-hero-svg-panel" />
                      <circle cx="140" cy="160" r="36" class="ui-hero-svg-avatar" />
                      <circle cx="260" cy="160" r="36" class="ui-hero-svg-avatar ui-hero-svg-avatar-alt" />
                      <circle cx="200" cy="270" r="36" class="ui-hero-svg-avatar ui-hero-svg-avatar-alt-2" />
                      <circle cx="200" cy="200" r="44" class="ui-hero-svg-search" />
                      <path d="M224 224 L252 252" class="ui-hero-svg-search-line" stroke-width="4" stroke-linecap="round" />
                      <path d="M80 100 H320 M80 320 H320" class="ui-hero-svg-gridline" />
                    </svg>
                  }
                  @case ('services') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M200 60 L320 130 V270 L200 340 L80 270 V130 Z" class="ui-hero-svg-hex" />
                      <path d="M200 110 L280 155 V245 L200 290 L120 245 V155 Z" class="ui-hero-svg-hex ui-hero-svg-hex-inner" />
                      <circle cx="200" cy="200" r="22" class="ui-hero-svg-core" />
                      <line x1="200" y1="60" x2="200" y2="110" class="ui-hero-svg-connector" />
                      <line x1="320" y1="130" x2="280" y2="155" class="ui-hero-svg-connector" />
                      <line x1="80" y1="130" x2="120" y2="155" class="ui-hero-svg-connector" />
                      <circle cx="200" cy="52" r="8" class="ui-hero-svg-node" />
                      <circle cx="328" cy="128" r="8" class="ui-hero-svg-node ui-hero-svg-node-delay" />
                      <circle cx="72" cy="128" r="8" class="ui-hero-svg-node ui-hero-svg-node-delay-2" />
                    </svg>
                  }
                  @case ('about') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <ellipse cx="200" cy="210" rx="150" ry="70" class="ui-hero-svg-globe" />
                      <path d="M50 210 Q200 120 350 210" class="ui-hero-svg-meridian" />
                      <path d="M50 210 Q200 300 350 210" class="ui-hero-svg-meridian" />
                      <line x1="200" y1="140" x2="200" y2="280" class="ui-hero-svg-meridian" />
                      <circle cx="130" cy="190" r="7" class="ui-hero-svg-node" />
                      <circle cx="200" cy="170" r="9" class="ui-hero-svg-node ui-hero-svg-node-delay" />
                      <circle cx="270" cy="200" r="7" class="ui-hero-svg-node ui-hero-svg-node-delay-2" />
                      <circle cx="175" cy="240" r="6" class="ui-hero-svg-node ui-hero-svg-node-delay-3" />
                      <path d="M130 190 Q165 175 200 170 Q235 195 270 200" class="ui-hero-svg-connect" />
                    </svg>
                  }
                  @case ('faq') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="70" y="80" width="260" height="56" rx="14" class="ui-hero-svg-card" />
                      <rect x="90" y="160" width="220" height="56" rx="14" class="ui-hero-svg-card ui-hero-svg-card-2" />
                      <rect x="110" y="240" width="180" height="56" rx="14" class="ui-hero-svg-card ui-hero-svg-card-3" />
                      <circle cx="310" cy="108" r="14" class="ui-hero-svg-faq-dot" />
                      <circle cx="290" cy="188" r="14" class="ui-hero-svg-faq-dot ui-hero-svg-node-delay" />
                      <circle cx="270" cy="268" r="14" class="ui-hero-svg-faq-dot ui-hero-svg-node-delay-2" />
                      <path d="M100 108 H240 M120 188 H220 M140 268 H200" class="ui-hero-svg-faq-line" />
                    </svg>
                  }
                  @case ('contact') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="80" y="110" width="240" height="160" rx="20" class="ui-hero-svg-panel" />
                      <path d="M80 130 L200 220 L320 130" class="ui-hero-svg-envelope" />
                      <circle cx="200" cy="200" r="80" class="ui-hero-svg-ring ui-hero-svg-ring-1" />
                      <circle cx="200" cy="200" r="110" class="ui-hero-svg-ring ui-hero-svg-ring-2" />
                      <path d="M60 300 Q200 260 340 300" class="ui-hero-svg-wave" />
                      <path d="M40 330 Q200 290 360 330" class="ui-hero-svg-wave ui-hero-svg-wave-2" />
                    </svg>
                  }
                  @case ('blogs') {
                    <svg class="ui-hero-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="100" y="70" width="200" height="260" rx="12" class="ui-hero-svg-page ui-hero-svg-page-back" />
                      <rect x="85" y="85" width="200" height="260" rx="12" class="ui-hero-svg-page ui-hero-svg-page-mid" />
                      <rect x="115" y="100" width="200" height="260" rx="12" class="ui-hero-svg-page ui-hero-svg-page-front" />
                      <path d="M145 150 H285 M145 185 H260 M145 220 H270 M145 255 H220" class="ui-hero-svg-textline" />
                      <rect x="145" y="290" width="80" height="8" rx="4" class="ui-hero-svg-textline-accent" />
                    </svg>
                  }
                }
            </div>
          }
        </div>

        @if (stats.length) {
          <div class="ui-public-hero-stats-bar">
            @for (stat of stats; track stat.label; let i = $index) {
              <div class="ui-public-hero-stat" [style.animation-delay.ms]="200 + i * 90">
                <p class="ui-public-hero-stat-value">{{ stat.value }}</p>
                <p class="ui-public-hero-stat-label">{{ stat.label }}</p>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class PublicHeroComponent {
  @Input() variant: PublicHeroVariant = 'home';
  @Input() kicker = '';
  @Input() badge = '';
  @Input() title = '';
  @Input() lead = '';
  @Input() backLink = '';
  @Input() backLabel = 'Back';
  @Input() compact = false;
  @Input() highlights: PublicHeroHighlight[] = [];
  @Input() stats: PublicHeroStat[] = [];
  @Input() infoCards: PublicHeroInfoCard[] = [];

  get showArt(): boolean {
    return !this.compact && this.variant !== 'minimal';
  }
}
