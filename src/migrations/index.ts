import * as migration_20250920_231428 from './20250920_231428';
import * as migration_20250921_181150 from './20250921_181150';
import * as migration_20250921_195216 from './20250921_195216';
import * as migration_20250927_232216 from './20250927_232216';
import * as migration_20251107_032057_carreras_y_miembros from './20251107_032057_carreras_y_miembros';
import * as migration_20251108_062819_multiple_roles from './20251108_062819_multiple_roles';
import * as migration_20251225_053422 from './20251225_053422';
import * as migration_20251225_230916_member_resume from './20251225_230916_member_resume';
import * as migration_20251227_204700 from './20251227_204700';
import * as migration_20260101_213958_media_processing from './20260101_213958_media_processing';
import * as migration_20260103_054313_event_requirements from './20260103_054313_event_requirements';
import * as migration_20260108_074538_project_links from './20260108_074538_project_links';
import * as migration_20260108_080338_project_link_label from './20260108_080338_project_link_label';
import * as migration_20261213_191444_hitos from './20261213_191444_hitos';
import * as migration_20261214_031052_equipo_creativo from './20261214_031052_equipo_creativo';
import * as migration_20261225_042416_trayectoria from './20261225_042416_trayectoria';

export const migrations = [
  {
    up: migration_20250920_231428.up,
    down: migration_20250920_231428.down,
    name: '20250920_231428',
  },
  {
    up: migration_20250921_181150.up,
    down: migration_20250921_181150.down,
    name: '20250921_181150',
  },
  {
    up: migration_20250921_195216.up,
    down: migration_20250921_195216.down,
    name: '20250921_195216',
  },
  {
    up: migration_20250927_232216.up,
    down: migration_20250927_232216.down,
    name: '20250927_232216',
  },
  {
    up: migration_20251107_032057_carreras_y_miembros.up,
    down: migration_20251107_032057_carreras_y_miembros.down,
    name: '20251107_032057_carreras_y_miembros',
  },
  {
    up: migration_20251108_062819_multiple_roles.up,
    down: migration_20251108_062819_multiple_roles.down,
    name: '20251108_062819_multiple_roles',
  },
  {
    up: migration_20251225_053422.up,
    down: migration_20251225_053422.down,
    name: '20251225_053422',
  },
  {
    up: migration_20251225_230916_member_resume.up,
    down: migration_20251225_230916_member_resume.down,
    name: '20251225_230916_member_resume',
  },
  {
    up: migration_20251227_204700.up,
    down: migration_20251227_204700.down,
    name: '20251227_204700',
  },
  {
    up: migration_20260101_213958_media_processing.up,
    down: migration_20260101_213958_media_processing.down,
    name: '20260101_213958_media_processing',
  },
  {
    up: migration_20260103_054313_event_requirements.up,
    down: migration_20260103_054313_event_requirements.down,
    name: '20260103_054313_event_requirements',
  },
  {
    up: migration_20260108_074538_project_links.up,
    down: migration_20260108_074538_project_links.down,
    name: '20260108_074538_project_links',
  },
  {
    up: migration_20260108_080338_project_link_label.up,
    down: migration_20260108_080338_project_link_label.down,
    name: '20260108_080338_project_link_label',
  },
  {
    up: migration_20261213_191444_hitos.up,
    down: migration_20261213_191444_hitos.down,
    name: '20261213_191444_hitos',
  },
  {
    up: migration_20261214_031052_equipo_creativo.up,
    down: migration_20261214_031052_equipo_creativo.down,
    name: '20261214_031052_equipo_creativo',
  },
  {
    up: migration_20261225_042416_trayectoria.up,
    down: migration_20261225_042416_trayectoria.down,
    name: '20261225_042416_trayectoria'
  },
];
