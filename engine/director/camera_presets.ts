// NJ Studio OS v10.3 - 16 Exponential-Eased Director Camera Presets (Cinema Camera, Speed-Ramp & Optics Engine)

export type CameraPresetId =
  | 'hero_portal_pullout'
  | 'hero_portal_dive'
  | 'macro_dutch_left'
  | 'macro_dutch_right'
  | 'overhead_topdown_drift'
  | 'whip_pan_left'
  | 'whip_pan_right'
  | 'impact_slam_shake'
  | 'low_angle_power_push'
  | 'split_compare_orbit'
  | 'drone_fpv_swoop'
  | 'orbital_360_drift'
  | 'pov_crash_zoom'
  | 'rack_focus_fg_to_bg'
  | 'rack_focus_bg_to_fg'
  | 'whip_tilt_up'
  | 'whip_tilt_down';

export interface DirectorCameraPreset {
  id: CameraPresetId;
  startZoom: number;
  endZoom: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  startPanX: number;
  startPanY: number;
  panX: number;
  panY: number;
  rgbSplit: boolean;
  motionBlur: number;
  easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)';
}

const EXP_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)' as const;

export const DIRECTOR_CAMERA_PRESETS: Record<CameraPresetId, DirectorCameraPreset> = {
  hero_portal_pullout: {
    id: 'hero_portal_pullout',
    startZoom: 1.68,
    endZoom: 1.0,
    rotX: 2,
    rotY: -2,
    rotZ: 0,
    startPanX: 0,
    startPanY: 0,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.65,
    easingCss: EXP_OUT,
  },
  hero_portal_dive: {
    id: 'hero_portal_dive',
    startZoom: 1.0,
    endZoom: 1.55,
    rotX: -2,
    rotY: 2,
    rotZ: 0,
    startPanX: 0,
    startPanY: 0,
    panX: 0,
    panY: -12,
    rgbSplit: true,
    motionBlur: 0.7,
    easingCss: EXP_OUT,
  },
  macro_dutch_left: {
    id: 'macro_dutch_left',
    startZoom: 1.18,
    endZoom: 1.04,
    rotX: 8,
    rotY: -12,
    rotZ: -2.5,
    startPanX: 28,
    startPanY: 10,
    panX: 0,
    panY: 0,
    rgbSplit: false,
    motionBlur: 0.35,
    easingCss: EXP_OUT,
  },
  macro_dutch_right: {
    id: 'macro_dutch_right',
    startZoom: 1.18,
    endZoom: 1.04,
    rotX: 8,
    rotY: 12,
    rotZ: 2.5,
    startPanX: -28,
    startPanY: 10,
    panX: 0,
    panY: 0,
    rgbSplit: false,
    motionBlur: 0.35,
    easingCss: EXP_OUT,
  },
  overhead_topdown_drift: {
    id: 'overhead_topdown_drift',
    startZoom: 1.06,
    endZoom: 1.14,
    rotX: 12,
    rotY: 0,
    rotZ: 0,
    startPanX: -14,
    startPanY: -18,
    panX: 14,
    panY: 12,
    rgbSplit: false,
    motionBlur: 0.2,
    easingCss: EXP_OUT,
  },
  whip_pan_left: {
    id: 'whip_pan_left',
    startZoom: 1.08,
    endZoom: 1.0,
    rotX: 0,
    rotY: -8,
    rotZ: 0,
    startPanX: 380,
    startPanY: 0,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.95,
    easingCss: EXP_OUT,
  },
  whip_pan_right: {
    id: 'whip_pan_right',
    startZoom: 1.08,
    endZoom: 1.0,
    rotX: 0,
    rotY: 8,
    rotZ: 0,
    startPanX: -380,
    startPanY: 0,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.95,
    easingCss: EXP_OUT,
  },
  impact_slam_shake: {
    id: 'impact_slam_shake',
    startZoom: 1.32,
    endZoom: 1.0,
    rotX: 0,
    rotY: 0,
    rotZ: -1.2,
    startPanX: 0,
    startPanY: -22,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.8,
    easingCss: EXP_OUT,
  },
  low_angle_power_push: {
    id: 'low_angle_power_push',
    startZoom: 1.0,
    endZoom: 1.16,
    rotX: -10,
    rotY: 4,
    rotZ: 0,
    startPanX: 0,
    startPanY: 24,
    panX: 0,
    panY: -12,
    rgbSplit: false,
    motionBlur: 0.3,
    easingCss: EXP_OUT,
  },
  split_compare_orbit: {
    id: 'split_compare_orbit',
    startZoom: 1.1,
    endZoom: 1.0,
    rotX: 3,
    rotY: -6,
    rotZ: 0,
    startPanX: -20,
    startPanY: 0,
    panX: 12,
    panY: 0,
    rgbSplit: false,
    motionBlur: 0.25,
    easingCss: EXP_OUT,
  },
  drone_fpv_swoop: {
    id: 'drone_fpv_swoop',
    startZoom: 0.65,
    endZoom: 1.15,
    rotX: -18,
    rotY: 22,
    rotZ: 12,
    startPanX: -420,
    startPanY: 380,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.85,
    easingCss: EXP_OUT,
  },
  orbital_360_drift: {
    id: 'orbital_360_drift',
    startZoom: 1.12,
    endZoom: 1.08,
    rotX: 6,
    rotY: 0,
    rotZ: 0,
    startPanX: -180,
    startPanY: 0,
    panX: 180,
    panY: 0,
    rgbSplit: false,
    motionBlur: 0.3,
    easingCss: EXP_OUT,
  },
  pov_crash_zoom: {
    id: 'pov_crash_zoom',
    startZoom: 1.0,
    endZoom: 2.8,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    startPanX: 0,
    startPanY: 0,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.95,
    easingCss: EXP_OUT,
  },
  rack_focus_fg_to_bg: {
    id: 'rack_focus_fg_to_bg',
    startZoom: 1.0,
    endZoom: 1.0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    startPanX: 0,
    startPanY: 0,
    panX: 0,
    panY: 0,
    rgbSplit: false,
    motionBlur: 0.05,
    easingCss: EXP_OUT,
  },
  rack_focus_bg_to_fg: {
    id: 'rack_focus_bg_to_fg',
    startZoom: 1.0,
    endZoom: 1.0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    startPanX: 0,
    startPanY: 0,
    panX: 0,
    panY: 0,
    rgbSplit: false,
    motionBlur: 0.05,
    easingCss: EXP_OUT,
  },
  whip_tilt_up: {
    id: 'whip_tilt_up',
    startZoom: 1.05,
    endZoom: 1.0,
    rotX: 18,
    rotY: 0,
    rotZ: 0,
    startPanX: 0,
    startPanY: 180,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.9,
    easingCss: EXP_OUT,
  },
  whip_tilt_down: {
    id: 'whip_tilt_down',
    startZoom: 1.05,
    endZoom: 1.0,
    rotX: -18,
    rotY: 0,
    rotZ: 0,
    startPanX: 0,
    startPanY: -180,
    panX: 0,
    panY: 0,
    rgbSplit: true,
    motionBlur: 0.9,
    easingCss: EXP_OUT,
  },
};

export function getCameraPreset(id: CameraPresetId): DirectorCameraPreset {
  return DIRECTOR_CAMERA_PRESETS[id] ?? DIRECTOR_CAMERA_PRESETS.hero_portal_pullout;
}
