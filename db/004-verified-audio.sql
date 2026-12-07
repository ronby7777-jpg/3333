UPDATE lessons SET title='茶水間道謝', scenario='同事幫了你一個忙。聽錄音中的第一句，這句在說什麼？' WHERE id='work';
UPDATE lessons SET title='回家打招呼', scenario='週末回家時大家都在客廳。聽錄音中的第二句，這句在說什麼？' WHERE id='family';
UPDATE lessons SET title='市場道別', scenario='熟客要離開了。聽錄音中的第三句，這句在說什麼？' WHERE id='life';
UPDATE lessons SET title='認證暖身：三句聽辨', scenario='聽完三句，選出錄音中的順序。' WHERE id='exam';
INSERT INTO phrases VALUES
('verified-work','work','謝謝','不同腔調的道謝用語可能不同。','同事幫了你一個忙。聽錄音中的第一句，這句在說什麼？'),
('verified-family','family','大家好','向一群家人或長輩打招呼時可以這樣說。','週末回家時大家都在客廳。聽錄音中的第二句，這句在說什麼？'),
('verified-life','life','下次再來玩','離開前可以用這句話表達期待再見。','熟客要離開了。聽錄音中的第三句，這句在說什麼？'),
('verified-exam','exam','先道謝，再打招呼，最後道別','能辨認三個日常用語，就試著照順序跟讀。','聽完三句，選出錄音中的順序。')
ON CONFLICT DO NOTHING;
INSERT INTO variants VALUES
('verified-work','sixian','恁仔細','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-1.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-work','hailu','承蒙你','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-2.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-work','dapu','勞瀝','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-3.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-work','raoping','承蒙你','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-4.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-work','zhaoan','勞力','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-5.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-work','south','多謝','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-6.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-family','sixian','大家好','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-1.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-family','hailu','大家好','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-2.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-family','dapu','大家好','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-3.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-family','raoping','大家好','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-4.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-family','zhaoan','大家好','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-5.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-family','south','大家好','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-6.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-life','sixian','正來尞','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-1.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-life','hailu','正來尞','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-2.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-life','dapu','正來尞','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-3.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-life','raoping','正來尞','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-4.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-life','zhaoan','正來尞','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-5.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-life','south','正來尞','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-6.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-exam','sixian','恁仔細、大家好、正來尞。','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-1.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-exam','hailu','承蒙你、大家好、正來尞。','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-2.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-exam','dapu','勞瀝、大家好、正來尞。','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-3.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-exam','raoping','承蒙你、大家好、正來尞。','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-4.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-exam','zhaoan','勞力、大家好、正來尞。','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-5.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html'),
('verified-exam','south','多謝、大家好、正來尞。','','https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-6.mp3','https://happyhakka.moe.edu.tw/Advanced/qa_q1.html')
ON CONFLICT DO NOTHING;
