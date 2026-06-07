import { ComponentFixture, TestBed } from '@angular/core/testing';
import { APP_LUCIDE_ICONS } from '../../../../core/config/icons.config';
import { MfaSettingsService } from '../../../../core/services/mfa-settings.service';
import { ToastService } from '../../../../core/services/toast.service';
import { MfaSettingsPanelComponent } from './mfa-settings-panel.component';

describe('MfaSettingsPanelComponent', () => {
  let fixture: ComponentFixture<MfaSettingsPanelComponent>;
  let component: MfaSettingsPanelComponent;
  let mfa: MfaSettingsService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [MfaSettingsPanelComponent],
      providers: [APP_LUCIDE_ICONS],
    }).compileComponents();

    fixture = TestBed.createComponent(MfaSettingsPanelComponent);
    component = fixture.componentInstance;
    component.userId = 'pat-1';
    mfa = TestBed.inject(MfaSettingsService);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('creates and shows disabled badge by default', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Disabled');
  });

  it('opens setup modal when enabling MFA', () => {
    component.onMasterToggle(true);
    fixture.detectChanges();
    expect(component.showSetupModal()).toBe(true);
  });

  it('enables MFA after confirming setup', () => {
    component.draftMethods.set({ authenticator: true, email: false, sms: false });
    component.confirmSetup();
    fixture.detectChanges();

    expect(mfa.isEnabledForUser('pat-1')).toBe(true);
    expect(component.settings().enabled).toBe(true);
    expect(component.showBackupModal()).toBe(true);
  });

  it('disables MFA after confirmation', () => {
    mfa.enableMfa('pat-1', { authenticator: true, email: true, sms: false });
    component.ngOnInit();
    fixture.detectChanges();

    component.confirmDisable();
    expect(mfa.isEnabledForUser('pat-1')).toBe(false);
    expect(component.settings().enabled).toBe(false);
  });

  it('saves platform policy when enabled', () => {
    component.showPlatformPolicy = true;
    component.ngOnInit();
    component.onPolicyToggle('requirePatients', true);
    expect(mfa.platformPolicy().requirePatients).toBe(true);
  });
});
