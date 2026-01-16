import type { Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";
import { GenerateContentConfig, HarmCategory } from "@google/genai";
import path from "path";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";

const stylePrompts = {
'Bold & Graphic': 'eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style', 'Tech/Futuristic': 'futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere', 'Minimalist': 'minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point', 'Photorealistic': 'photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field', 'Illustrated': 'illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style',
}

const colorSchemeDescriptions = {
vibrant: 'vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette',
sunset: 'warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow', 
forest: 'natural green tones, earthy colors, calm and organic palette, fresh atmosphere',
neon: 'neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow',
purple: 'purple-dominant color palette, magenta and violet tones, modern and stylish mood',
monochrome: 'black and white color scheme, high contrast, dramatic lighting, timeless aesthetic',
ocean: 'cool blue and teal tones, aquatic color palette, fresh and clean atmosphere',
pastel: 'soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic',
}

export const generateThumbnail = async (req : Request, res : Response) => {
    try {
        const {userId} = req.session;
        if (!userId) {
            return res.status(401).json({message : "Unauthorized"})
        } 
        const {title,prompt : user_prompt,style,aspect_ratio,color_scheme,text_overlay,image_url,prompt_used,isGenerating} = req.body;
        
        if (!title || !user_prompt || !style || !aspect_ratio || !color_scheme || !text_overlay || !image_url || !prompt_used || !isGenerating) {
            return res.status(400).json({message : "All fields are required"})
        }
        
        const thumbnail = await Thumbnail.create({
          userId,
          title,
          user_prompt,
          style,
          aspect_ratio,
          color_scheme,
          text_overlay,
          image_url,
          prompt_used,
          isGenerating
        }) 

        const model = "gemini-3-pro-image-preview"
        const generationConfig : GenerateContentConfig = {
            maxOutputTokens : 1024,
            temperature : 1,
            topP : 0.95,
            responseModalities : ["IMAGE"],
            imageConfig : {
              aspectRatio : aspect_ratio || "16:9",
              imageSize : "1K"
            },
            safetySettings : [
              {category : HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold : "BLOCK_NONE"},
              {category : HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold : "BLOCK_NONE"},
              {category : HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold : "BLOCK_NONE"},
              {category : HarmCategory.HARM_CATEGORY_HARASSMENT, threshold : "BLOCK_NONE"}
            ]
        }

        let prompt = `Create a ${stylePrompts [style as keyof typeof stylePrompts]} for: "${title}"`;
        if(color_scheme) {
            prompt += `Use a ${colorSchemeDescriptions [color_scheme as keyof typeof colorSchemeDescriptions]} color scheme.`
        }
        if(user_prompt) {
            prompt += `Additional details: ${user_prompt}.`
        }
        prompt += `The thumbnail should be ${aspect_ratio}, visually stunning, and designed to maximize click-through rate. Make it bold, professional, and impossible to ignore.`

        await thumbnail.save();
        // Generate image using AI model
        const response = await ai.models.generateContent({
          model,
          contents : prompt,
          config : generationConfig
        })

        // check if response is valid
        if(!response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
          throw new Error("Failed to generate image")
        }
        const parts = response.candidates?.[0]?.content?.parts;

        let finalBuffer : Buffer | null = null;
        for(const part of parts){
          if(part.inlineData?.data){
            finalBuffer = Buffer.from(part.inlineData.data, "base64");
            break;
          }
        }
        if(!finalBuffer){
          throw new Error("Failed to generate image")
        }
        const filename = `thumbnail-${Date.now()}.png`;
        const filePath = path.join('images', filename);

        // create the image directory if it doesn't exist
        await fs.mkdirSync('images',filename)
        //write final image to the file
        await fs.writeFileSync(filePath, finalBuffer);

        //update thumbnail with image url
        thumbnail.image_url = filePath;
        thumbnail.isGenerating = false;
        await thumbnail.save();

        //upload to cloudinary
        const Uploadresult = await cloudinary.uploader.upload(filePath, {
          folder : "thumbnails",
          resource_type : "image"
        })  
        thumbnail.image_url = Uploadresult.url;
        thumbnail.isGenerating = false;
        await thumbnail.save();

        res.status(200).json({
          message : "Thumbnail generated successfully",
          thumbnail
        })
        //remove image file from disk
        fs.unlinkSync(filePath);

    } catch (error : any) {
        res.status(500).json({
          message : error.message
        })
    }
} 
