import mongoose, { Schema, Document } from 'mongoose';

export interface IPresetDocument extends Document {
  name: string;
  description?: string;
  isCustom: boolean;
  tracks: {
    id: string;
    volume: number;
    enabled: boolean;
  }[];
  binaural?: {
    enabled: boolean;
    waveType: string;
    baseFrequency: number;
    deltaFrequency: number;
    volume: number;
    isMuted: boolean;
    solfeggioFreq?: number;
  };
  visualizer?: {
    mode: string;
    intensity: number;
    speed: number;
    theme: string;
    audioReactive: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const PresetSchema = new Schema<IPresetDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    isCustom: { type: Boolean, default: true },
    tracks: [
      {
        id: { type: String, required: true },
        volume: { type: Number, required: true, min: 0, max: 1 },
        enabled: { type: Boolean, default: true },
      },
    ],
    binaural: {
      enabled: { type: Boolean, default: false },
      waveType: { type: String, default: 'delta' },
      baseFrequency: { type: Number, default: 216 },
      deltaFrequency: { type: Number, default: 2.5 },
      volume: { type: Number, default: 0.5 },
      isMuted: { type: Boolean, default: false },
      solfeggioFreq: { type: Number },
    },
    visualizer: {
      mode: { type: String, default: 'rain' },
      intensity: { type: Number, default: 0.6 },
      speed: { type: Number, default: 1.0 },
      theme: { type: String, default: 'midnight' },
      audioReactive: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

export const PresetModel =
  mongoose.models.Preset || mongoose.model<IPresetDocument>('Preset', PresetSchema);
