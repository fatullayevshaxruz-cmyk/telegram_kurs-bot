
const TelegramBot = require("node-telegram-bot-api"); 
const express = require('express');
const cors = require('cors');

const token = "8489083924:AAG4g9Ir2Ddvl72K9OmwhkL4elBpfVb46_A";

const bot = new TelegramBot(process.env.BOT_TOKEN, {polling: true});
const app = express();

app.use(express.json());
app.use(cors())


const bootstrap = () => {
    bot.setMyCommands([
        {command:'/start', description:"Kurslar haqida ma'lumot"},
        {command:'/courses', description:"Barcha Kurslar"},
    ]);

    bot.on ("message", async (msg) => { 
        const chatId = msg.chat.id;
        const text = msg.text;

        
        if( text === '/start'){
            bot.sendMessage(
                chatId,
                "Dasturlash Kurlari botimizga xush kelibsiz",
                {
                    reply_markup:{
                        keyboard:[
                            [
                                {
                                    text: "Kurslarni ko'rish",
                                    web_app:{
                                        url: "https://telegram-web-bot-ikq7.vercel.app"
                                    }
                                }
                            ]
                        ]
                    }
                }
              )
            }


            if(text === "/courses") {
                await bot.sendMessage(
                    chatId,
                    "Dasturlash Kurlari botimizga xush kelibsiz",
                    {
                        reply_markup:{
                            inline_keyboard:[
                                [
                                    {
                                        text:"Kurslarni Ko'rish",
                                        web_app:{
                                            url: "https://telegram-web-bot-ikq7.vercel.app",
                                        }
                                    }
                                ]
                            ]
                        }
                    }
                )
            }

            if(msg.web_app_data?.data) {
                try{
                    const data = JSON.parse(msg.web_app_data?.data);
                    await bot.sendMessage(
                        chatId,
                          "Bizni tanlaganingiz uchun raxmat, Siz sotib olgan kurslar ro'yxati"
                        );
                

                for (item of data) {
                    await bot.sendPhoto(chatId, item.Image)
                    await bot.sendMessage(
                        chatId,
                        `${item.title} - ${item.quantity}x`                        
                    );
                }

                await bot.sendMessage(
                    chatId,
                    `Umumiy narx - ${data.reduce((a, c) => a + c.price * c.quantity, 0)
                        .toLocaleString("en-us",
                            {
                            style: "currency",
                            currency: "USD"
                            })}`
                );

            } catch (error) {
                    console.log(error);

                }
            }
          
    });
}
console.log('hammasi zur shaxruz')
;


bootstrap();

app.post("/web_data", async (req, res) => {
    const {queryID, products } =  req.body;

    try{
        await bot.answerWebAppQuery(queryID, {
            type: "article",
            id: queryID,
            title:"Muvafaqiyatli xarid qildingiz",
            input_message_content: {
                message_text: `Xaridingiz uchun raxmat, siz ${products.
                    reduce((a, c) => a + c.price * c.quantity, 0)
                        .toLocaleString("en-us",
                            {
                            style: "currency",
                            currency: "USD"
                            })} qiymatiga ega mahsulot sotib oldingiz, ${products.map (
                                c => `${c.title} ${c.quantity}X`)
                            .join(', ')}`,
            },
        });
        return res.status(200).json({});
    }catch (error){
        return res.status(500).json({});
    }
});

app.listen(process.env.PORT || 8000, () => 
console.log('Server started')
);