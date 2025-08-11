import { GoogleGenAI, Type } from "@google/genai";
import type { VideoClip } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const videoClipSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: 'The creative title of the video clip.',
      },
      description: {
        type: Type.STRING,
        description: 'A brief, engaging description of the clip\'s content.',
      },
      duration: {
        type: Type.STRING,
        description: 'The clip duration in MM:SS format (e.g., "01:23").',
      },
    },
    required: ["name", "description", "duration"],
  },
};

interface GeminiClipResponse {
  name: string;
  description: string;
  duration: string; // "MM:SS"
}

const parseDuration = (durationStr: string): number => {
  if (typeof durationStr !== 'string') return 0;
  const parts = durationStr.split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return parts[0] * 60 + parts[1];
  }
  const singleNumber = Number(durationStr);
  if (!isNaN(singleNumber)) {
      return singleNumber;
  }
  return 0; // fallback
};


export const generateVideoClips = async (): Promise<Omit<VideoClip, 'id' | 'serialNumber' | 'uploadDate' | 'notes'>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a diverse list of 15 video clips for a video editor's portfolio. For each clip, provide a creative name, a brief description, and its duration. Include drone shots of various landscapes (mountains, coastlines), dynamic cityscapes (day and night), close-ups of nature (flowers, insects), and abstract motion graphics.",
      config: {
        responseMimeType: "application/json",
        responseSchema: videoClipSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedClips = JSON.parse(jsonText) as GeminiClipResponse[];

    return parsedClips.map((clip, index) => ({
      name: clip.name,
      thumbnailDataUrl: `https://picsum.photos/seed/gen${index + 1}/400/225`,
      duration: parseDuration(clip.duration),
      description: clip.description,
    }));

  } catch (error) {
    console.error("Error generating video clips:", error);
    // Return a fallback array in case of API error to ensure UI doesn't break
    return Array.from({ length: 15 }).map((_, i) => ({
        name: `نموذج مقطع ${i + 1}`,
        description: 'حدث خطأ أثناء جلب البيانات. هذا محتوى بديل.',
        duration: 15,
        thumbnailDataUrl: `https://picsum.photos/seed/fallback${i}/400/225`,
    }));
  }
};