import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());

const MOVIES_FILE_PATH = path.join(process.cwd(), "data", "movies.json");
const CONFIG_FILE_PATH = path.join(process.cwd(), "data", "config.json");

// Helper to read config
function readConfig(): any {
  try {
    if (!fs.existsSync(CONFIG_FILE_PATH)) {
      fs.mkdirSync(path.dirname(CONFIG_FILE_PATH), { recursive: true });
      const defaultConfig = { telegramChannelUsername: "kino_uz_channel" };
      fs.writeFileSync(CONFIG_FILE_PATH, JSON.stringify(defaultConfig, null, 2));
      return defaultConfig;
    }
    const data = fs.readFileSync(CONFIG_FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading config:", error);
    return { telegramChannelUsername: "kino_uz_channel" };
  }
}

// Helper to write config
function writeConfig(config: any) {
  try {
    fs.mkdirSync(path.dirname(CONFIG_FILE_PATH), { recursive: true });
    fs.writeFileSync(CONFIG_FILE_PATH, JSON.stringify(config, null, 2));
  } catch (error) {
    console.error("Error writing config:", error);
  }
}

// Helper to clean channel name
function cleanChannelName(input: string): string {
  let clean = input.trim();
  clean = clean.replace(/^(https?:\/\/)?(www\.)?t\.me\//i, "");
  clean = clean.replace(/^tg:\/\/resolve\?domain=/i, "");
  clean = clean.replace(/^@/, "");
  clean = clean.replace(/\/+$/, "");
  return clean;
}

// Helper to read movies from JSON
function readMovies(): any[] {
  try {
    if (!fs.existsSync(MOVIES_FILE_PATH)) {
      // Ensure directory exists
      fs.mkdirSync(path.dirname(MOVIES_FILE_PATH), { recursive: true });
      fs.writeFileSync(MOVIES_FILE_PATH, JSON.stringify([], null, 2));
      return [];
    }
    const data = fs.readFileSync(MOVIES_FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading movies file:", error);
    return [];
  }
}

// Helper to write movies to JSON
function writeMovies(movies: any[]) {
  try {
    fs.mkdirSync(path.dirname(MOVIES_FILE_PATH), { recursive: true });
    fs.writeFileSync(MOVIES_FILE_PATH, JSON.stringify(movies, null, 2));
  } catch (error) {
    console.error("Error writing movies file:", error);
  }
}

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes

// 1. Get all movies
app.get("/api/movies", (req, res) => {
  const movies = readMovies();
  // Sort movies: newest additions first
  const sortedMovies = [...movies].sort((a, b) => {
    return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
  });
  res.json(sortedMovies);
});

// 2. Delete a movie
app.post("/api/movies/delete", (req, res) => {
  const { id } = req.body;
  if (!id) {
    res.status(400).json({ error: "Kino ID kiritilishi shart" });
    return;
  }
  let movies = readMovies();
  const initialLength = movies.length;
  movies = movies.filter((m) => m.id !== id);
  if (movies.length === initialLength) {
    res.status(404).json({ error: "Kino topilmadi" });
    return;
  }
  writeMovies(movies);
  res.json({ success: true, message: "Kino muvaffaqiyatli o'chirildi" });
});

// 3. Reset movies to default list
app.post("/api/movies/reset", (req, res) => {
  const defaultMovies = [
    {
      "id": "1",
      "title": "Yulduzlararo",
      "originalTitle": "Interstellar",
      "year": 2014,
      "rating": 8.7,
      "genres": ["Fantastika", "Sarguzasht", "Drama"],
      "duration": "2soat 49daqiqa",
      "description": "Insoniyat kelajagi xavf ostida qolgan bir vaqtda, bir guruh tadqiqotchilar kosmik kemada yangi yashash sayyorasini topish maqsadida qora tuynuk orqali sayohatga otlanishadi.",
      "posterUrl": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600",
      "videoUrl": "https://t.me/kino_uz_channel/101",
      "views": 0,
      "addedAt": "2026-07-10T12:00:00.000Z",
      "language": "O'zbek tilida (Tarjima)",
      "quality": "FHD 1080p"
    },
    {
      "id": "2",
      "title": "Gladiator II",
      "originalTitle": "Gladiator II",
      "year": 2024,
      "rating": 7.3,
      "genres": ["Jangari", "Tarixiy", "Drama"],
      "duration": "2soat 30daqiqa",
      "description": "Buyuk gladiator Maksimusning o'limidan yillar o'tib, uning o'g'li Lyusiy imperiyaning zolim hukmdorlariga qarshi Rim Kolizeyida o'z sha'ni va Rim kelajagi uchun jangga kiradi.",
      "posterUrl": "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?q=80&w=600",
      "videoUrl": "https://t.me/kino_uz_channel/102",
      "views": 0,
      "addedAt": "2026-07-12T15:30:00.000Z",
      "language": "O'zbek tilida (Tarjima)",
      "quality": "FHD 1080p"
    },
    {
      "id": "3",
      "title": "Avatar: Suv Yo'li",
      "originalTitle": "Avatar: The Way of Water",
      "year": 2022,
      "rating": 7.6,
      "genres": ["Fantastika", "Sarguzasht", "Jangari"],
      "duration": "3soat 12daqiqa",
      "description": "Salli oilasi Pandora sayyorasida tinch yashashga urinadi, biroq qadimgi dushman qaytib kelgach, ular okean bo'yida yashovchi Metkayina qabilasidan panoh topishga va suv osti olamida kurashishga majbur bo'lishadi.",
      "posterUrl": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600",
      "videoUrl": "https://t.me/kino_uz_channel/103",
      "views": 0,
      "addedAt": "2026-07-13T09:15:00.000Z",
      "language": "O'zbek tilida (Tarjima)",
      "quality": "UHD 4K"
    },
    {
      "id": "4",
      "title": "Muqaddima",
      "originalTitle": "Inception",
      "year": 2010,
      "rating": 8.8,
      "genres": ["Fantastika", "Triller", "Detektiv"],
      "duration": "2soat 28daqiqa",
      "description": "Tushlar olamidan eng qimmatbaho sirlarni o'g'irlash bilan shug'ullanadigan professional o'g'ri Kobbga g'ayrioddiy vazifa topshiriladi: inson ongiga yangi g'oyani joylashtirish (shakllantirish).",
      "posterUrl": "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=600",
      "videoUrl": "https://t.me/kino_uz_channel/104",
      "views": 0,
      "addedAt": "2026-07-14T11:45:00.000Z",
      "language": "O'zbek tilida (Tarjima)",
      "quality": "FHD 1080p"
    },
    {
      "id": "5",
      "title": "Sherlok Xolms",
      "originalTitle": "Sherlock Holmes",
      "year": 2009,
      "rating": 7.6,
      "genres": ["Detektiv", "Komediya", "Sarguzasht"],
      "duration": "2soat 08daqiqa",
      "description": "Afsonaviy detektiv Sherlok Xolms va uning sodiq do'sti doktor Uotson butun Angliya xavfsizligiga tahdid solayotgan qora sehrgar va fitnachi Lord Blekvudni fosh qilish uchun aql bovar qilmas tergov boshlashadi.",
      "posterUrl": "https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=600",
      "videoUrl": "https://t.me/kino_uz_channel/105",
      "views": 0,
      "addedAt": "2026-07-15T08:20:00.000Z",
      "language": "O'zbek tilida (Tarjima)",
      "quality": "HD 720p"
    }
  ];
  writeMovies(defaultMovies);
  res.json({ success: true, movies: defaultMovies });
});

// 4. Add a specific manual movie (Optional, for flexibility)
app.post("/api/movies/add", (req, res) => {
  const { title, originalTitle, year, rating, genres, duration, description, posterUrl, videoUrl, language, quality } = req.body;
  if (!title || !year || !description) {
    res.status(400).json({ error: "Sarlavha, yil va tavsif kiritilishi shart" });
    return;
  }
  const movies = readMovies();
  const newMovie = {
    id: Date.now().toString(),
    title,
    originalTitle: originalTitle || title,
    year: parseInt(year),
    rating: parseFloat(rating) || 7.0,
    genres: Array.isArray(genres) ? genres : ["Drama"],
    duration: duration || "2soat",
    description,
    posterUrl: posterUrl || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600",
    videoUrl: videoUrl || "https://t.me/kino_uz_channel/999",
    views: 0,
    addedAt: new Date().toISOString(),
    language: language || "O'zbek tilida (Tarjima)",
    quality: quality || "HD 720p"
  };
  movies.push(newMovie);
  writeMovies(movies);
  res.json({ success: true, movie: newMovie });
});

// 5. AUTOMATICALLY ADD MOVIES WITH GEMINI AI
app.post("/api/movies/auto-add", async (req, res) => {
  const { genre, count } = req.body;
  const numToGenerate = parseInt(count) || 5;
  const currentMovies = readMovies();
  const existingTitles = currentMovies.map((m) => `${m.title} (${m.originalTitle || ""})`).join(", ");

  const requestedGenrePrompt = genre && genre !== "Barchasi" 
    ? `The movies MUST strictly belong to the genre or category of "${genre}".`
    : "The movies can be of any high-interest genres (e.g., Action/Jangari, Sci-Fi/Fantastika, Drama, Thriller/Triller, Comedy/Komediya, Adventure/Sarguzasht, Detective/Detektiv).";

  const systemInstruction = `You are an expert movie catalog automated system in Uzbekistan. 
Your job is to discover and generate a list of ${numToGenerate} REAL, highly popular movies (either classic masterpieces or modern hits) that are NOT already in this database: [${existingTitles}].
For each movie, populate the fields below precisely in Uzbek language (except original title).
${requestedGenrePrompt}

Return the results strictly as a JSON array of objects.`;

  try {
    const prompt = `Generate a JSON array of exactly ${numToGenerate} highly interesting movies that are globally recognized and loved.
Do NOT repeat any movie listed in the current database.
Make sure the movie names are translated to Uzbek (the 'title' field) as they are typically named in Uzbek cinema (e.g. 'Inception' -> 'Muqaddima', 'The Matrix' -> 'Matritsa', 'Interstellar' -> 'Yulduzlararo', 'Pirates of the Caribbean' -> 'Karib dengizi qaroqchilari', 'The Lord of the Rings' -> 'Uzuklar hukmdori', etc.).

For the Unsplash poster, provide a 'posterKeywords' string (2-4 descriptive English keywords) that will perfectly search for a movie poster/background on Unsplash. Examples:
- 'neon cyberpunk sci-fi city'
- 'medieval knights sword battle'
- 'outer space futuristic planet'
- 'scary haunted mansion horror'
- 'magical wizard ancient castle'

Provide realistic ratings (e.g. 7.5 to 9.2), correct durations (e.g., '2soat 15daqiqa'), and a high-quality enticing movie description written in fluent Uzbek language.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of newly generated popular movies",
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "Uzbek translated movie title",
              },
              originalTitle: {
                type: Type.STRING,
                description: "Original English or native title of the movie",
              },
              year: {
                type: Type.INTEGER,
                description: "Release year of the movie (e.g., 2023)",
              },
              rating: {
                type: Type.NUMBER,
                description: "Movie rating between 1.0 and 10.0",
              },
              genres: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Uzbek genre categories (e.g., 'Fantastika', 'Jangari', 'Drama', 'Triller', 'Komediya', 'Sarguzasht', 'Detektiv', 'Qo\'rqinchli', 'Tarixiy')",
              },
              duration: {
                type: Type.STRING,
                description: "Duration formatted like '2soat 15daqiqa' or '1soat 45daqiqa'",
              },
              description: {
                type: Type.STRING,
                description: "An exciting, high-quality summary of the movie plot written in fluent Uzbek language",
              },
              posterKeywords: {
                type: Type.STRING,
                description: "2-4 descriptive keywords in English to search for high-quality Unsplash image",
              },
              language: {
                type: Type.STRING,
                description: "Uzbek dubbing language description, usually 'O'zbek tilida (Tarjima)' or 'O'zbekcha dublyaj'",
              },
              quality: {
                type: Type.STRING,
                description: "Movie quality tier, e.g., 'FHD 1080p', 'UHD 4K' or 'HD 720p'",
              }
            },
            required: ["title", "originalTitle", "year", "rating", "genres", "duration", "description", "posterKeywords", "language", "quality"],
          },
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Gemini returned empty response text");
    }

    const newMoviesData = JSON.parse(textOutput.trim());
    if (!Array.isArray(newMoviesData)) {
      throw new Error("Gemini response is not a valid array");
    }

    const finalAddedMovies: any[] = [];
    const movies = readMovies();

    newMoviesData.forEach((movieData: any, idx: number) => {
      // Avoid duplicate titles if any slip through
      const isDuplicate = movies.some(
        (m) =>
          m.title.toLowerCase() === movieData.title.toLowerCase() ||
          m.originalTitle.toLowerCase() === movieData.originalTitle.toLowerCase()
      );

      if (!isDuplicate) {
        // Map posterKeywords to dynamic Unsplash featured image search URL
        // Unsplash source featured URL format: https://images.unsplash.com/featured/800x1200/?keyword1,keyword2
        const keywordsClean = movieData.posterKeywords
          ? encodeURIComponent(movieData.posterKeywords.replace(/\s+/g, ","))
          : "cinema";
        
        // Generate pseudo-random Telegram view count (e.g., between 1,000 and 15,000)
        const mockViews = Math.floor(Math.random() * 14000) + 1000;
        
        // Create random video post ID to look like a real Telegram bot download post
        const randomPostId = Math.floor(Math.random() * 500) + 100;
        const config = readConfig();
        const activeChannel = config.telegramChannelUsername || "kino_uz_channel";

        const movieWithId = {
          id: `${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 4)}`,
          title: movieData.title,
          originalTitle: movieData.originalTitle,
          year: movieData.year,
          rating: movieData.rating,
          genres: movieData.genres,
          duration: movieData.duration,
          description: movieData.description,
          posterUrl: `https://images.unsplash.com/featured/600x900/?movie,${keywordsClean}`,
          videoUrl: `https://t.me/${activeChannel}/${randomPostId}`,
          views: 0,
          addedAt: new Date().toISOString(),
          language: movieData.language || "O'zbek tilida (Tarjima)",
          quality: movieData.quality || "FHD 1080p"
        };

        movies.push(movieWithId);
        finalAddedMovies.push(movieWithId);
      }
    });

    if (finalAddedMovies.length > 0) {
      writeMovies(movies);
    }

    res.json({
      success: true,
      addedCount: finalAddedMovies.length,
      addedMovies: finalAddedMovies,
      totalCount: movies.length,
    });
  } catch (error: any) {
    console.error("Error in auto-add movie generator:", error);
    res.status(500).json({
      error: "Kinolar avtomatik qo'shilmadi",
      details: error.message || error,
    });
  }
});


// 6. Increment movie view count when watched
app.post("/api/movies/watch", (req, res) => {
  const { id } = req.body;
  if (!id) {
    res.status(400).json({ error: "Kino ID kiritilishi shart" });
    return;
  }
  const movies = readMovies();
  const movieIndex = movies.findIndex((m) => m.id === id);
  if (movieIndex === -1) {
    res.status(404).json({ error: "Kino topilmadi" });
    return;
  }
  movies[movieIndex].views = (movies[movieIndex].views || 0) + 1;
  writeMovies(movies);
  res.json({ success: true, views: movies[movieIndex].views });
});


// 7. Update movie quality tier
app.post("/api/movies/update-quality", (req, res) => {
  const { id, quality } = req.body;
  if (!id || !quality) {
    res.status(400).json({ error: "Kino ID va sifat kiritilishi shart" });
    return;
  }
  const movies = readMovies();
  const movieIndex = movies.findIndex((m) => m.id === id);
  if (movieIndex === -1) {
    res.status(404).json({ error: "Kino topilmadi" });
    return;
  }
  movies[movieIndex].quality = quality;
  writeMovies(movies);
  res.json({ success: true, quality });
});


// 8. Download project ZIP file
app.get("/download-project-zip", (req, res) => {
  const zipPath = path.join(process.cwd(), "kinobot_full_project.zip");
  if (fs.existsSync(zipPath)) {
    res.setHeader("Content-Disposition", 'attachment; filename="kinobot_full_project.zip"');
    res.setHeader("Content-Type", "application/zip");
    res.sendFile(zipPath);
  } else {
    res.status(404).json({ error: "ZIP fayli topilmadi. Agentdan ZIP faylni qayta yaratishni so'rang." });
  }
});

// 9. Download static site ZIP
app.get("/download-static-zip", (req, res) => {
  const zipPath = path.join(process.cwd(), "kinobot_static_site.zip");
  if (fs.existsSync(zipPath)) {
    res.setHeader("Content-Disposition", 'attachment; filename="kinobot_static_site.zip"');
    res.setHeader("Content-Type", "application/zip");
    res.sendFile(zipPath);
  } else {
    res.status(404).json({ error: "Static ZIP fayli topilmadi." });
  }
});


// 10. Get configuration
app.get("/api/config", (req, res) => {
  const config = readConfig();
  res.json(config);
});

// 11. Save configuration and optionally update all existing movies
app.post("/api/config", (req, res) => {
  const { telegramChannelUsername, updateExistingLinks } = req.body;
  if (!telegramChannelUsername) {
    res.status(400).json({ error: "Telegram kanal nomi kiritilishi shart" });
    return;
  }

  const cleanChannel = cleanChannelName(telegramChannelUsername);
  const config = readConfig();
  config.telegramChannelUsername = cleanChannel;
  writeConfig(config);

  if (updateExistingLinks) {
    const movies = readMovies();
    let updatedCount = 0;
    const updatedMovies = movies.map((movie) => {
      if (movie.videoUrl) {
        // Match t.me/something/post_id
        const urlMatch = movie.videoUrl.match(/t\.me\/([a-zA-Z0-9_]+)\/(\d+)/);
        if (urlMatch) {
          const postId = urlMatch[2];
          movie.videoUrl = `https://t.me/${cleanChannel}/${postId}`;
          updatedCount++;
        } else {
          if (movie.videoUrl.includes("t.me/")) {
            movie.videoUrl = `https://t.me/${cleanChannel}/${movie.id}`;
            updatedCount++;
          }
        }
      }
      return movie;
    });

    if (updatedCount > 0) {
      writeMovies(updatedMovies);
    }

    res.json({ 
      success: true, 
      config, 
      message: `Kanal muvaffaqiyatli o'zgartirildi: @${cleanChannel}. ${updatedCount} ta kinoning havolalari yangilandi!` 
    });
  } else {
    res.json({ 
      success: true, 
      config, 
      message: `Kanal muvaffaqiyatli o'zgartirildi: @${cleanChannel}.` 
    });
  }
});


// Express and Vite Middleware Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
