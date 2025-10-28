import { createCanvas } from "canvas";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { sequelize } from '../config/database.js'; // added
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const generateSummaryImage = async (
    totalCountries,
    timeStamp,
    CountryModel
) => {
    try{
        const top5 = await CountryModel.findAll({
            order: [
              [sequelize.literal('estimated_gdp IS NULL'), 'ASC'],
              ['estimated_gdp', 'DESC']
            ],
            limit: 5,
        });

        const width = 800;
        const height = 600;
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext("2d");

        // Background
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        // Title
        ctx.fillStyle = "#000000";
        ctx.font = "bold 30px Sans";
        ctx.fillText("Country API Summary", width / 2, 60);

        ctx.font = '20px Sans';
        ctx.fillText(`Total Countries: ${totalCountries}`,width/ 2, 120 );
        ctx.fillText(`Last Refresh: ${timeStamp.toUTCString()}`, width / 2, 160);

        // Top 5 Countries by GDP
        ctx.font = "bold 24px Sans";
        ctx.textAlign = 'left';
        ctx.fillText("Top 5 Countries by Estimated GDP", 100, 240);

        ctx.font = "20px Sans";
        let yPos = 280;
        top5.forEach((country, index) => {
            const gdp = country.estimated_gdp 
            ? `$${Number(country.estimated_gdp).toLocaleString()}`
            : "N/A";
            const text = `${index + 1}. ${country.name} - ${gdp}`;
            ctx.fillText(text, 120, yPos);
            yPos += 40;
        })

        const cacheDir = path.join(__dirname, '../../cache');
        if (!fs.existsSync(cacheDir)){
            fs.mkdirSync(cacheDir, { recursive: true });
        }

        const imagePath = path.join(cacheDir, 'summary.png');
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(imagePath, buffer);

        console.log("Summary image generated successfully");
    }
    catch(error){
        console.error("Error generating summary image:", error);
        throw error;
    }
}