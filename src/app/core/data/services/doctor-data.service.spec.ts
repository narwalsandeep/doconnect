import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { createDoctor } from '../../../../testing/factories';
import { DoctorDataSource } from '../contracts/doctor.data-source';
import { DOCTOR_DATA_SOURCE } from '../tokens/data-source.tokens';
import { DoctorDataService } from './doctor-data.service';

describe('DoctorDataService', () => {
  let service: DoctorDataService;
  let source: jasmine.SpyObj<DoctorDataSource>;

  beforeEach(() => {
    source = jasmine.createSpyObj<DoctorDataSource>('DoctorDataSource', [
      'getDoctors',
      'getVisibleDoctors',
      'getDoctorById',
    ]);

    TestBed.configureTestingModule({
      providers: [DoctorDataService, { provide: DOCTOR_DATA_SOURCE, useValue: source }],
    });

    service = TestBed.inject(DoctorDataService);
  });

  it('delegates getDoctors to data source', () => {
    const doctors = [createDoctor()];
    source.getDoctors.and.returnValue(of(doctors));

    let result: unknown;
    service.getDoctors().subscribe((value) => (result = value));

    expect(source.getDoctors).toHaveBeenCalled();
    expect(result).toEqual(doctors);
  });

  it('delegates getVisibleDoctors to data source', () => {
    const doctors = [createDoctor({ searchVisible: true })];
    source.getVisibleDoctors.and.returnValue(of(doctors));

    let result: unknown;
    service.getVisibleDoctors().subscribe((value) => (result = value));

    expect(source.getVisibleDoctors).toHaveBeenCalled();
    expect(result).toEqual(doctors);
  });

  it('delegates getDoctorById to data source', () => {
    const doctor = createDoctor();
    source.getDoctorById.and.returnValue(of(doctor));

    let result: unknown;
    service.getDoctorById('doc-1').subscribe((value) => (result = value));

    expect(source.getDoctorById).toHaveBeenCalledWith('doc-1');
    expect(result).toEqual(doctor);
  });
});
