import { createBooking, createDoctor, createPatient } from '../../../../testing/factories';
import { isBooking, isDoctor, isPatient, isReview, isTeam } from './model-guards.util';

describe('model guards', () => {
  it('validates doctor shape', () => {
    expect(isDoctor(createDoctor())).toBe(true);
    expect(isDoctor({ ...createDoctor(), role: 'patient' })).toBe(false);
    expect(isDoctor({ id: 'x' })).toBe(false);
  });

  it('validates patient shape', () => {
    expect(isPatient(createPatient())).toBe(true);
    expect(isPatient({ ...createPatient(), dob: 123 })).toBe(false);
  });

  it('validates booking shape', () => {
    expect(isBooking(createBooking())).toBe(true);
    expect(isBooking({ id: 'b1' })).toBe(false);
  });

  it('validates team shape', () => {
    expect(isTeam({ id: 't1', name: 'Cardio', doctorIds: [] })).toBe(true);
    expect(isTeam({ id: 't1' })).toBe(false);
  });

  it('validates review shape', () => {
    expect(
      isReview({
        id: 'r1',
        rating: 5,
        status: 'published',
      })
    ).toBe(true);
    expect(isReview({ id: 'r1', rating: 'five' })).toBe(false);
  });
});
