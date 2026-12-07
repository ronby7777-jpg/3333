UPDATE lessons SET title='揪同事來聚餐', scenario='午休前，邀同事一起去聚餐。' WHERE id='work';
UPDATE lessons SET title='用早餐話題問候', scenario='早上回家，問問長輩吃過早餐了沒。' WHERE id='family';
UPDATE lessons SET title='市場買魚', scenario='在市場看到新鮮的魚，試著用客語說說。' WHERE id='life';
UPDATE lessons SET title='表達口渴', scenario='用一句完整的客語句子表達需求。' WHERE id='exam';
INSERT INTO phrases VALUES
('audio-work','work','大家一起去聚餐。','「共下」表示一起。','午休前，你想邀同事一起去聚餐。'),
('audio-family','family','你吃早餐了沒？','「食朝」是吃早餐。','早上回家，試著問長輩有沒有吃早餐。'),
('audio-life','life','這條魚很新鮮！','買魚時可用「萋」來說新鮮。','在市場看到新鮮的魚，你會怎麼說？'),
('audio-exam','exam','我口渴，想喝茶。','「食茶」是喝茶。','試著用一句話表達口渴，想喝茶。')
ON CONFLICT DO NOTHING;
INSERT INTO variants VALUES
('audio-work','sixian','大家共下來去打鬥敘。','tai gaˊ kiung ha loiˇ hi daˋ deu xi。','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/1/11.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=1'),
('audio-work','hailu','大家共下來去打鬥敘。','tai+ gaˋ kiung+ ha+ loi hiˇ daˊ deuˇ siˇ。','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/2/11.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=2'),
('audio-family','sixian','你食朝吂？','nˇ siid zeuˊ mangˇ？','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/1/1.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=1'),
('audio-family','hailu','你食朝吂？','ngi shidˋ zhauˋ mang？','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/2/1.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=2'),
('audio-life','sixian','這尾魚仔當萋！','iaˋ miˊ ngˇ eˋ dongˊ qiˊ！','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/1/15.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=1'),
('audio-life','hailu','這尾魚仔當萋！','liaˊ mui ng er dongˋ ciˋ！','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/2/15.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=2'),
('audio-exam','sixian','𠊎嘴燥，想食茶。','ngaiˇ zoi zauˊ，xiongˋ siid caˇ。','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/1/16.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=1'),
('audio-exam','hailu','𠊎嘴渴，想食茶。','ngai zhoiˇ hod，siongˊ shidˋ ca。','https://elearning.hakka.gov.tw/hakka/files/living_sentences/practice/1/2/16.mp3','https://elearning.hakka.gov.tw/hakka/living-sentence?c=1&v=1&d=2')
ON CONFLICT DO NOTHING;
