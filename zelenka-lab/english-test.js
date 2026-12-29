(() => {
  const pairs = [
    ['Войти','Sign in'],['Смотреть задания','Browse tasks'],['Свечение','Glow'],['Первый экран','Hero section'],
    ['Зарабатывайте онлайн:','Earn online:'],['быстро и безопасно','quickly and securely'],
    ['Биржа микро-заданий: подписки, отзывы, регистрации.','A marketplace for microtasks: follows, reviews, and sign-ups.'],
    ['Безопасные сделки, арбитраж и выплаты после проверки.','Secure transactions, dispute resolution, and payments after approval.'],
    ['Найти задание','Find a task'],['Разместить задание','Post a task'],['Задания','Tasks'],
    ['биржа, где','the marketplace'],['платят сразу','that pays promptly'],
    ['Пример оформления статистики — данные не подключены','Example statistics — data is not connected'],
    ['Ручная модерация','Manual review'],['каждого задания','for every task'],['Живой арбитраж','Human arbitration'],['по правилам сервиса','under platform rules'],['Деньги на балансе','Funds in your balance'],['после приёмки отчёта','after your report is approved'],['Безопасная сделка','Secure transactions'],['оплата в резерве','payment held in reserve'],['Рейтинг','Ratings'],['у обеих сторон','for both parties'],['Поддержка','Support'],['помощь с вопросами','here to help'],['Плёночное зерно','Film grain'],
    ['выплачено исполнителям за 30 дней','paid to workers in 30 days'],['участников','members'],['на площадке','on the platform'],['заданий выполнено','tasks completed'],['за месяц','this month'],['отчётов принимаются','of reports are approved'],['сразу','instantly'],['комиссия за вывод','withdrawal fee'],['на любую сумму','on any amount'],
    ['Выбирайте задания под себя','Choose tasks that suit you'],['Подписки','Follows'],['Отзывы','Reviews'],['Установки','Installs'],['Просмотры','Views'],['Регистрации','Sign-ups'],['Лайки','Likes'],['Смотреть все задания','Browse all tasks'],
    ['Одно задание —','One task —'],['пара минут','just a few minutes'],['Подписки, отзывы, регистрации и установки. Так проходит обычное задание на Zelenka.Work — от ленты до денег на балансе.','Follows, reviews, sign-ups, and installs. Here is how a typical task goes, from the feed to your balance.'],['Выбираете задание','Choose a task'],['Цена, срок и условия видны сразу','See the price, deadline, and requirements upfront'],['Отправляете отчёт','Submit your report'],['Скрин или текст — как просит заказчик','Send a screenshot or text as requested'],['Заказчик проверяет','The client reviews it'],['Не ответил вовремя — отчёт примется сам','If they miss the deadline, your report is approved automatically'],['Без холда — можно сразу вывести','No hold — withdraw as soon as it arrives'],
    ['Чем мы отличаемся','How we compare'],['от обычной биржи','to other marketplaces'],['Сравните условия: Zelenka.Work против бирж и Telegram-чатов','Compare Zelenka.Work with other marketplaces and Telegram chats'],['Листайте таблицу вправо →','Scroll right to see more →'],['Условия','Feature'],['Прочие биржи','Other marketplaces'],['Чаты и каналы','Chats and channels'],['Когда приходят деньги?','When do you get paid?'],['Сразу после приёмки','As soon as work is approved'],['Через 3–14 дней холда','After a 3–14 day hold'],['Когда заплатит админ','When the admin pays'],['Если заказчик пропал?','What if the client disappears?'],['Оплата уже в резерве','Payment is already reserved'],['Решает поддержка','Support decides'],['Денег не будет','No payment'],['Задания?','Tasks?'],['Проверены модератором','Reviewed by moderators'],['Проверка автоматическая','Automatic review'],['Без проверки','No review'],['Комиссия за вывод?','Withdrawal fee?'],['Комиссия перевода','Transfer fee'],['Споры?','Disputes?'],['Живой арбитр за ≈ 2 часа','A human arbitrator in about 2 hours'],['Тикет в поддержку','Support ticket'],['Решать некому','No one to help'],['Для заказчика?','For clients?'],['Платите за принятые отчёты','Pay for approved reports'],['Списание за любой отчёт','Charged for every report'],['Предоплата админу','Pay the admin upfront'],
    ['Топ исполнителей','Top workers'],['Пример оформления рейтинга — данные не подключены','Example leaderboard — data is not connected'],['Тут можете быть вы','You could be here'],['Занять','Claim'],['место','your spot'],['Как начать зарабатывать','Start earning in three steps'],['30 секунд','30 seconds'],['Зарегистрируйтесь','Sign up'],['Без собеседований, портфолио и резюме','No interviews, portfolio, or résumé required'],['5 минут','5 minutes'],['Выполните задание','Complete a task'],['Выберите задание в ленте и отправьте отчёт','Choose a task and submit your report'],['Получите деньги','Get paid'],['Выплата падает на баланс после приёмки отчёта','Your payment reaches your balance once your report is approved'],
    ['Отзывы после выплаты','Reviews from our community'],['Рейтинг площадки','Platform rating'],['на основе 912 отзывов','based on 912 reviews'],['Исполнитель','Worker'],['Заказчик','Client'],
    ['Вывожу маленькими суммами по 100–200 ₽ — и ни рубля комиссии. Раньше на вывод уходила половина заработка.','I withdraw small amounts with no fee. Before, fees ate up half my earnings.'],['Оплата пришла через минуту после приёмки. Впервые вижу такую скорость.','The payment arrived a minute after approval. That is impressively fast.'],['Запустил задания на отзывы вечером — к утру было 40 принятых отчётов. Плачу только за то, что принял сам.','I posted review tasks in the evening and had 40 approved reports by morning. I only pay for what I approve.'],['Спор решили за пару часов в мою пользу. Арбитраж реально работает.','My dispute was resolved in my favour in a couple of hours. Arbitration really works.'],['Условия в карточке совпадают с тем, что реально нужно сделать. Без сюрпризов.','The task requirements match the work. No surprises.'],['За два дня первые 300 подписчиков. Спорные отчёты отдаю в арбитраж.','I got my first 300 followers in two days. Disputed reports go to arbitration.'],['Вечером закрываю 10–15 заданий. Деньги на балансе сразу после приёмки, ничего не жду.','I complete 10–15 tasks in the evening. The money arrives as soon as they are approved.'],['Беру по 5–6 заданий в день по пути на работу. Приятная добавка к зарплате.','I do five or six tasks on my commute. A nice addition to my salary.'],['Отзывы пишут по делу и с фото. Слабые отчёты отклонила — деньги вернулись в бюджет.','The reviews are thoughtful and include photos. Rejected reports return to my budget.'],['Сумма за задание видна заранее и уже зарезервирована. Нет страха, что не заплатят.','The task payment is visible upfront and already reserved, so I know I will get paid.'],['Один раз отчёт отклонили без причины. Открыл спор — арбитр вернул оплату за час.','A report was rejected without reason. I opened a dispute and got paid within an hour.'],['Тест игры с удержанием 3 дня. По аналитике видно, что люди реально заходят.','We tested a game over three days. Analytics showed people really came back.'],['Все задания проверены модератором. Ни разу не попалось что-то мутное.','Every task is reviewed by a moderator. I have not come across anything suspicious.'],['Первое задание сделала через пять минут после регистрации. Всё понятно без инструкций.','I completed my first task five minutes after signing up. Everything was easy to understand.'],
    ['Частые вопросы','Common questions'],['Не нашли ответ? Подробнее о работе площадки и обращении в поддержку — в справке.','Still have questions? Learn more about the platform and contacting support in our help centre.'],['Как связаться с поддержкой','Contact support'],['Нужно ли проходить собеседование?','Do I need an interview?'],['Нет. Достаточно зарегистрироваться, выбрать задание и выполнить его по инструкции. Портфолио и резюме не нужны.','No. Just sign up, choose a task, and follow the instructions. No portfolio or résumé required.'],['Когда я получу оплату?','When will I get paid?'],['Сразу после приёмки отчёта. Сумма за задание зарезервирована заранее, поэтому зачисление происходит без холда и расписаний.','As soon as your report is approved. The payment is reserved in advance, with no hold or payment schedule.'],['Что если заказчик не принимает отчёт?','What if the client does not review my report?'],['Если заказчик не проверил отчёт в установленный срок, средства переводятся исполнителю автоматически. При споре обратитесь к модератору через раздел «Споры».','If the client misses the review deadline, payment is sent automatically. For disputes, contact a moderator through the disputes section.'],['Есть ли минимальная сумма для вывода?','Is there a minimum withdrawal amount?'],['Минимальная сумма и комиссия зависят от выбранной платёжной системы. Условия отображаются при оформлении вывода.','Minimum amounts and fees depend on the payment method. You will see the terms before withdrawing.'],['Можно ли работать с телефона?','Can I work from my phone?'],['Да. Лента и интерфейс площадки доступны в мобильном браузере.','Yes. The task feed and platform are available in your mobile browser.'],['Как разместить задание заказчику?','How do I post a task?'],['Выберите категорию, напишите инструкцию и цену за отчёт. Сумма уйдёт в резерв, задание проверит модератор, и оно появится в ленте. Платите только за принятые отчёты.','Choose a category, add instructions and a price. Funds are reserved, the task is moderated, and then it appears in the feed. You pay only for approved reports.'],['Какие задания не пройдут модерацию?','Which tasks are not allowed?'],['Задания с передачей личных данных и привязкой своих карт, с обманом пользователей или нарушением правил площадок. Полный список — в правилах сервиса.','Tasks involving personal data, linking payment cards, deception, or violations of platform rules are prohibited. See the full list in our terms.'],
    ['теперь в телефоне','now on your phone'],['бесплатно и без смс','free and easy to use'],['Скачать приложение','Download the app'],['для Android','for Android'],['Android 8.0+ · версия 1.0.4','Android 8.0+ · version 1.0.4'],['Скачать на телефон','Download for your phone'],['Наведите камеру','Point your camera'],['на QR-код','at the QR code'],
    ['Навигация','Navigation'],['О бирже','About'],['Правила','Rules'],['Лента заданий','Task feed'],['Как начать','Getting started'],['Вопросы','Questions'],['Полезное','Resources'],['Правила сервиса','Terms of service'],['Заказчикам','For clients'],['Проект','Project'],['правилами сервиса','terms of service'],['. Все права защищены.','. All rights reserved.'],['© 2026 Zelenka.Work — проект LOLzteam. Используя сайт, вы соглашаетесь с','© 2026 Zelenka.Work, a LOLzteam project. By using this site, you agree to the'],
    ['Соцсети','Social'],['Одноразовое','One-time'],['Без холда','No hold'],['Приёмка сразу','Instant approval'],['Автоприёмка','Auto-approved'],['Репосты','Reposts'],['Опрос','Poll'],['1 клик','1 click'],['Активность','Engagement'],['Проверено','Verified'],['Эскроу','Escrow'],['Подписчики','Followers'],['Мгновенно','Instant'],['Высокая оплата','High pay'],['Маркетплейс','Marketplace'],['Гео','Local'],['Карты','Maps'],['Игры','Games'],['Гарантия','Guaranteed'],['Быстро','Quick'],
    ['Подписаться на Telegram-канал инвестора + реакция на 3 последних поста','Follow an investor’s Telegram channel and react to three recent posts'],['Вступить в группу бренда одежды и сделать репост конкурсного поста','Join a clothing brand group and repost the giveaway'],['Проголосовать за вариант №2 в открытом опросе канала','Vote for option 2 in a channel poll'],['Просмотр ролика 2 минуты + лайк и осмысленный комментарий от 5 слов','Watch a video, like it, and leave a thoughtful comment'],['Вступить на Discord-сервер и подтвердить номер в канале verify','Join a Discord server and verify your number'],['Подписаться на канал с новостями технологий и включить уведомления','Follow a technology news channel and turn on notifications'],['Оставить готовый отзыв на Авито (аккаунт старше 1 месяца, текст выдам)','Post a prepared review on Avito'],['Поставить 5 звёзд товару на WB и прикрепить фото из готового архива','Rate a product and attach a photo'],['Написать отзыв о кофейне в Москве на Яндекс.Картах (текст готов)','Write a prepared review of a coffee shop'],['Оставить честный отзыв на компанию в 2ГИС по готовым тезисам','Leave an honest review of a business'],['Установить мобильную игру из Google Play и дойти до 3 уровня','Install a mobile game and reach level 3'],['Скачать приложение из RuStore, открыть на 10 секунд и сделать скриншот','Download an app, open it, and take a screenshot']
  ];
  pairs.push(
    ['Живая лента заданий','Live task feed'],['Проект экосистемы','An ecosystem project'],['Эскроу-защита','Escrow protection'],['Оплачивает 90% работ','Pays for 90% of work'],['Подписаться в БАЗАР','Follow BAZAR'],['Соц активность','Social engagement'],['Перейти по ссылке в , сделать подписку телеграмм канал и поставить любую реакцию на пост','Follow the link, subscribe to the Telegram channel and react to a post'],['Задание за деньги "Подписаться в БАЗАР."','Paid task: Follow BAZAR'],['вчера в 19:22','Yesterday at 19:22'],['Начать выполнение','Start task'],['Успешно выполнено','Completed'],['Скрыть','Hide'],['В чёрный список','Block'],['Описание задания','Task description'],['Надо зарегистрироваться, и приглашать рефералов, за каждого реферала платят 50руб.','Sign up and invite referrals. Each referral pays 50 ₽.'],['Для подтверждения задания вам необходимо указать:','To verify this task, provide:'],['Пришлите мне ваш скрин.','Please send a screenshot.'],['Дополнительная информация','Additional information'],['Время на выполнение','Time limit'],['У вас будет 1 час на выполнение задания','You have one hour to complete the task'],['Проверка отчёта','Report review'],['Заказчик не проверяет отчёт вручную — он принимается сразу после отправки. После приёмки у заказчика есть ещё 24 часа, чтобы открыть спор.','The report is approved automatically after submission. The client has 24 hours after approval to open a dispute.'],['Холд выплаты','Payment hold'],['Деньги не замораживают: сумма придёт на баланс сразу после приёмки отчёта.','There is no payment hold: funds reach your balance as soon as your report is approved.'],['Когда придут деньги','When you will be paid'],['Сразу после отправки отчёта — приёмка мгновенная, холда нет. Доработка или спор сдвигают срок.','Immediately after submission: approval is instant and there is no hold. Revisions or disputes can delay payment.'],['Отчёт и результаты','Report and results'],['Осталось:','Time remaining:'],['Введите информацию, запрошенную в блоке "Для подтверждения задания":','Enter the information requested to verify the task:'],['Введите текст...','Enter text...'],['Осталось символов: 5000','Characters remaining: 5000'],['Отказаться','Cancel'],['Отправить отчёт','Submit report'],['Отчет №166738','Report #166738'],['только что','Just now'],['На проверке','Under review'],['Оплачено','Paid'],['Отчёт на проверке. Если заказчик не ответит, он будет принят в ближайшие минуты.','Your report is under review. If the client does not respond, it will be approved shortly.'],['Отчёт принят — 2 ₽ уже на балансе.','Report approved — 2 ₽ is in your balance.'],['Скрин прикрепил: @russ038','Screenshot attached: @russ038'],['Взял в работу:','Started:'],['1 минуту назад','1 minute ago'],['Отправил отчёт:','Report submitted:'],['Выполнял за','Completed in'],['0 мин. 10 сек.','10 seconds'],['Обратите внимание!','Please note'],['Прочтите информацию перед началом выполнения задания.','Read the information before starting the task.'],['О выполнении','About this task'],['Перейдите по этой ссылке.','Follow this link.'],['Проверить отчет','Check report'],['Вернитесь на страницу задания, убедитесь в том, что появилось окошко в блоке "Отчет и рез.".','Return to the task page and check that the report box has appeared.'],['Ограниченные сроки','Time limit'],['Обратите внимание, что для выполнения этого задания вам отводится всего лишь 1 час!','Please note that you have only one hour to complete this task.'],
    ['этой ссылке','this link'],['2 дня назад','2 days ago'],['заработано','earned'],['вчера','yesterday'],['3 дня назад','3 days ago'],['принято','approved'],['40 отчётов','40 reports'],['неделю назад','a week ago'],['подписчиков за 2 дня','followers in 2 days'],['5 дней назад','5 days ago'],['4 дня назад','4 days ago'],['получено','received'],['62 отзыва','62 reviews'],['6 дней назад','6 days ago'],['установок','installs'],['2 недели назад','2 weeks ago'],['сегодня','today'],
    ['Отчёты','Reports'],['Мои задания','My tasks'],['Мои работы','My work'],['1 работа со сроком на исходе','1 task nearing its deadline'],['Ожидает выплаты','Awaiting payment'],['2 работы','2 tasks'],['Ближайшая выплата','Next payment'],['Процент принят','Approval rate'],['Холд и споры','Holds and disputes'],['Показано 1 из 1','Showing 1 of 1'],['Подписка на канал','Follow a channel'],['· 40 минут назад','· 40 minutes ago'],['В работе','In progress'],['Сдать отчёт','Submit report'],['Работы','Work'],['Чаты','Chats'],['Показано 6 объявлений','Showing 6 listings'],['По умолчанию','Default'],['Проверить форму обратной связи','Test a feedback form'],['Микрозадачи · Одноразовое · 60 минут · example.com','Microtasks · One-time · 60 minutes · example.com'],['Набрать текст со скана','Type text from a scan'],['Расшифровать голосовое сообщение','Transcribe a voice message'],['1 отчёт на проверке','1 report under review'],['старейший ждёт 19 ч 22 мин','oldest waiting 19 h 22 min'],['Начать проверку','Start review'],['В спорах','In dispute'],['· вчера в 12:32','· yesterday at 12:32'],['Готово, скриншот приложен.','Done, screenshot attached.'],['Оплатить','Pay'],['Главная','Home'],['Комментарии','Comments'],['Отзыв о кофейне на картах','Coffee shop review'],['Задание за деньги «Отзыв о кофейне на картах»','Paid task: coffee shop review'],['6 ноября в 19:54','November 6 at 19:54'],['Отчёт №6','Report #6'],['6 ноября в 19:56','November 6 at 19:56'],['Отзыв опубликован и прошёл модерацию, ссылка и скриншот приложены.','The review is published and approved; link and screenshot attached.'],['Участники','Members'],['На сайте с 6 ноября 2026','Member since November 6, 2026'],['в сети','Online'],['Выполняю аккуратно и в срок','Careful work, delivered on time'],['Оценки','Ratings'],['50 оценок','50 ratings'],['нет оценок','No ratings'],['Витрина','Showcase'],['Стена','Wall'],['Трофеи','Trophies'],['Предупреждения','Warnings'],
    ['Простая регистрация на сайте сервиса по ссылке (без верификации)','Sign up for a service using the link (no verification)'],['Регистрация','Sign-up'],['Добавить бесплатную игру в список желаемого (Wishlist) в Steam','Add a free game to your Steam wishlist'],['Заполнить онлайн-анкету покупателя электроники (10 простых вопросов)','Complete a short electronics shopper survey'],['Анкета','Survey'],['Зарегистрировать аккаунт на игровом форуме и подтвердить email','Create a gaming forum account and confirm your email'],['Дочитать статью об автопутешествиях до конца + подписка на автора','Read a travel article and follow the author'],['Дзен','Dzen'],['Чтение','Reading'],['Протестировать функционал оформления заказа в боте и прислать лог','Test a bot checkout and send the log'],['Тестирование','Testing']
  );
  pairs.push(
    ['Зерно фона карточки приложения','App card background grain'],['Интенсивность','Intensity'],['Свечение фона','Background glow'],['Примерьте фон на первом экране','Preview the hero background'],['Сбросить','Reset'],['Сцены поверх свечения — можно выбрать несколько','Scenes over the glow — select multiple'],['Звёздное поле','Star field'],['Жидкий шёлк','Liquid silk'],['Объёмные лучи','Light rays'],['Северная вуаль','Northern veil'],['Варп-сетка','Warp grid'],['Метеоры','Meteors'],['Преломление','Refraction'],['Без фактуры','No texture'],['Белые звёзды сверху, в зелёном свете и по краям нижних рядов.','White stars above, in the green light and along the lower rows.'],['Карточки','Cards'],['Изменения видны сразу','Changes appear immediately'],['Размер карточек','Card size'],['Расстояние между карточками','Space between cards'],['При отрицательном значении карточки перекрываются.','Negative values make cards overlap.'],['Расстояние между рядами','Space between rows'],['Отступ карточек от кнопок','Space below buttons'],['Добавить третий ряд','Add a third row'],['Изгиб дуги','Arc curvature'],['Наклон плоскости','Plane tilt'],['Раскрытие карточек','Card spread'],['Чёткость карточек','Card sharpness'],['Сила размытия','Blur intensity'],['При наведении или фокусе карточка остаётся чёткой.','Cards remain sharp on hover or focus.'],['Нахлёст карточек','Card overlap'],['Сила нахлёста','Overlap amount'],['Нахлёст ограничен для читаемости; расстояние между рядами подстраивается автоматически.','Overlap is limited for readability; row spacing adjusts automatically.'],['Затемнение по бокам','Darken sides'],['Да','Yes'],['Убрать градиент снизу','Remove bottom gradient'],['Тени карточек','Card shadows'],['Нет','No'],['Сила тени','Shadow intensity'],['Настройки карточек действуют до обновления страницы.','Card settings last until the page is refreshed.'],['Варианты свечения','Glow styles'],['Оттенок','Tint'],['Исходный','Original'],['Мята','Mint'],['Шалфей','Sage'],['Нефрит','Jade'],['Мягкий','Soft'],['Свет и карточки','Light and cards'],['За карточками','Behind cards'],['Сквозь карточки','Through cards'],['Поверх карточек','Over cards'],['Первый ряд остаётся без подсветки, нижние ряды растворяются в свечении.','The first row stays unlit; lower rows fade into the glow.'],['Затемнение сверху','Top shading'],['Включить затемнение','Enable shading'],['Плотность вверху','Top opacity'],['Плотность перехода','Transition opacity'],['Начало перехода','Transition start'],['Конец перехода','Transition end'],['Затемнение снизу','Bottom shading'],['Плотность внизу','Bottom opacity'],['Плотность перехода снизу','Bottom transition opacity'],['Начало перехода снизу','Bottom transition start'],['Конец перехода снизу','Bottom transition end'],['Светлые участки','Highlights'],['Интенсивность','Intensity'],['Высота свечения','Glow height'],['Дуга','Arc'],['Отступ под карточками','Space below cards'],['Размытие низа','Bottom blur'],['Сделок','Transactions'],['Оплачивает','Pays for'],['работ','of work'],['Перейдите по','Follow'],['Снег','Snow'],['Авито','Avito'],['Яндекс.Карты','Yandex Maps'],['Яндекс','Yandex'],['2ГИС','2GIS']
  );
  const translations = new Map(pairs);
  const normalize = value => value.replace(/\s+/g, ' ').trim();
  function translate(value) {
    const key = normalize(value);
    if (translations.has(key)) return value.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, before, after) => before + translations.get(key) + after);
    const count = key.match(/^(\d[\d ]*) задан(?:ий|ия|ие)$/);
    if (count) return value.replace(key, `${count[1]} tasks`);
    const from = key.match(/^от (\d+) ₽$/);
    if (from) return value.replace(key, `from ${from[1]} ₽`);
    const mins = key.match(/^(\d+) мин$/);
    if (mins) return value.replace(key, `${mins[1]} min`);
    const paid = key.match(/^(\d+)% оплат$/);
    if (paid) return value.replace(key, `${paid[1]}% paid`);
    if (key === '1 час') return value.replace(key, '1 hour');
    return value;
  }
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const observedRoots = new WeakSet();
  const attributes = ['aria-label', 'placeholder', 'title', 'data-description'];
  const language = document.getElementById('site-language');
  const languageTrigger = language.querySelector('.language-trigger');
  const languageOptions = language.querySelector('.language-options');
  const languageButtons = [...languageOptions.querySelectorAll('button')];
  let currentLanguage = 'en';

  function localizeText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest('#site-language, [data-reveal-visual], [contenteditable="true"]') || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA'].includes(parent.tagName)) return;
    let entry = originalText.get(node);
    if (!entry || (node.nodeValue !== entry.ru && node.nodeValue !== entry.en)) {
      entry = { ru: node.nodeValue, en: translate(node.nodeValue) };
      originalText.set(node, entry);
    }
    const value = entry[currentLanguage];
    if (node.nodeValue !== value) node.nodeValue = value;
  }

  function localizeAttributes(element) {
    if (element.closest('#site-language')) return;
    let entries = originalAttributes.get(element);
    if (!entries) {
      entries = {};
      originalAttributes.set(element, entries);
    }
    attributes.forEach(attribute => {
      if (!element.hasAttribute(attribute)) return;
      const value = element.getAttribute(attribute);
      let entry = entries[attribute];
      if (!entry || (value !== entry.ru && value !== entry.en)) {
        entry = { ru: value, en: translate(value) };
        entries[attribute] = entry;
      }
      if (value !== entry[currentLanguage]) element.setAttribute(attribute, entry[currentLanguage]);
    });
  }

  function process(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      localizeText(root);
      return;
    }
    if (root.nodeType === Node.ELEMENT_NODE) localizeAttributes(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) localizeText(walker.currentNode);
    root.querySelectorAll?.('[aria-label],[placeholder],[title],[data-description]').forEach(localizeAttributes);
    root.querySelectorAll?.('*').forEach(element => {
      if (element.shadowRoot) {
        observe(element.shadowRoot);
        process(element.shadowRoot);
      }
    });
  }

  const observer = new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'characterData') localizeText(record.target);
      else if (record.type === 'attributes') localizeAttributes(record.target);
      else record.addedNodes.forEach(process);
    });
  });

  function observe(root) {
    if (observedRoots.has(root)) return;
    observedRoots.add(root);
    observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  }

  function setLanguage(value) {
    currentLanguage = value === 'ru' ? 'ru' : 'en';
    document.documentElement.lang = currentLanguage;
    const isRussian = currentLanguage === 'ru';
    languageTrigger.setAttribute('aria-label', isRussian ? 'Язык: Русский' : 'Language: English');
    languageTrigger.lang = currentLanguage;
    languageTrigger.querySelector('.language-code').textContent = isRussian ? 'Ru' : 'En';
    languageOptions.setAttribute('aria-label', isRussian ? 'Язык' : 'Language');
    languageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === currentLanguage));
    });
    document.title = currentLanguage === 'ru' ? 'Zelenka.Work — зарабатывайте онлайн, быстро и безопасно' : 'Zelenka.Work — earn online, quickly and securely';
    document.querySelector('meta[name="description"]').content = currentLanguage === 'ru'
      ? 'Находите микрозадания на Zelenka.Work. Безопасные сделки, арбитраж и выплаты после проверки.'
      : 'Find microtasks on Zelenka.Work. Secure transactions, dispute resolution, and payments after approval.';
    process(document.body);
  }

  function setLanguageMenuOpen(open, restoreFocus = false) {
    languageOptions.hidden = !open;
    languageTrigger.setAttribute('aria-expanded', String(open));
    if (restoreFocus) languageTrigger.focus();
  }

  languageTrigger.addEventListener('click', () => setLanguageMenuOpen(languageOptions.hidden));
  languageButtons.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.language !== currentLanguage) setLanguage(button.dataset.language);
    setLanguageMenuOpen(false, true);
  }));
  language.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !languageOptions.hidden) {
      event.preventDefault();
      setLanguageMenuOpen(false, true);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setLanguageMenuOpen(true);
      const index = languageButtons.indexOf(document.activeElement);
      const next = index < 0
        ? languageButtons.find(button => button.dataset.language === currentLanguage)
        : languageButtons[(index + (event.key === 'ArrowDown' ? 1 : -1) + languageButtons.length) % languageButtons.length];
      next?.focus();
    }
  });
  language.addEventListener('focusout', event => {
    if (event.relatedTarget && !language.contains(event.relatedTarget)) setLanguageMenuOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!languageOptions.hidden && !language.contains(event.target)) setLanguageMenuOpen(false);
  });

  observe(document.body);
  setLanguage('en');
})();
