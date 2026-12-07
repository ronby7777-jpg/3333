INSERT INTO accents VALUES
('sixian','四縣'),('hailu','海陸'),('south','南四縣（六堆）'),
('dapu','大埔'),('raoping','饒平'),('zhaoan','詔安')
ON CONFLICT DO NOTHING;
INSERT INTO lessons VALUES
('work','在茶水間道謝','職場日常',3,'同事幫你拿了杯咖啡。試著用客語道聲謝。'),
('family','回家先問候','家庭與長輩',3,'週末回家，碰到正在準備午餐的長輩。'),
('life','離開市場前道別','生活消費',3,'逛完市場，要和熟識的攤商道別。'),
('exam','開場先打招呼','認證暖身',3,'想像你要向同組的考生打招呼。')
ON CONFLICT DO NOTHING;
INSERT INTO phrases VALUES
('thanks','work','謝謝','不同腔調可能用不同詞來道謝。','同事幫了你一個忙，你會怎麼回應？'),
('meal','family','吃飽了嗎？','也可以作為熟人見面的招呼。','在午餐時間見到長輩，你會怎麼問候？'),
('bye','life','下次再來玩','離開前用這句話表達再次見面的期待。','熟客要離開了，試著邀請對方下次再來。'),
('hello','exam','大家好','適合對一群人打招呼。','簡短自我介紹之前，先跟大家打聲招呼。')
ON CONFLICT DO NOTHING;
INSERT INTO variants VALUES
('thanks','sixian','恁仔細','anˋ ziiˋ se',NULL,'https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('thanks','hailu','承蒙你','shin mung ngi',NULL,'https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('meal','sixian','食飽吂？','siid bauˋ mangˇ',NULL,'https://hakkadict.moe.edu.tw/search_result/?id=22950'),
('meal','hailu','食飽吂？','shidˋ bauˊ mang',NULL,'https://hakkadict.moe.edu.tw/search_result/?id=22950'),
('bye','sixian','正來尞','','','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('bye','hailu','正來尞','','','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('hello','sixian','大家好','','','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('hello','hailu','大家好','','','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html')
ON CONFLICT DO NOTHING;
