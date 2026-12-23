# Нейронная сеть разработчика / Developer Neural Network

Персональный статический сайт Slipcast-dev. Откройте `index.html` через статический HTTP-сервер:

```sh
python3 -m http.server 8766
```

Язык интерфейса определяется по настройкам браузера при первом посещении. Переключатель сохраняет выбранный язык. Публичные репозитории автоматически синхронизируются через GitHub API и образуют интерактивные узлы трёхмерной нейронной сети вокруг ядра разработчика. Последний успешно загруженный каталог и локальный резерв позволяют открыть проекты при сбое API. GitHub Actions обновляет резерв при публикации и каждые 15 минут. Каталог содержит даты обновления и последней отправки изменений, а также последний стабильный релиз (если он опубликован).

## Новые публичные репозитории / New public repositories

При создании публичного репозитория заполните поле **Description** двумя краткими вариантами в едином поле GitHub:

```text
RU: Утилита автоматизации задач для macOS. | EN: A task automation utility for macOS.
```

Разделитель `|` и метки `RU:` / `EN:` обязательны для надёжного определения языка. Формат поддерживается и при редактировании поля **About → Description** уже существующего репозитория. Сайт автоматически подхватит публичный проект при очередной синхронизации без ручного обновления каталога. Если одного языкового варианта нет, карточка сообщит об этом на языке интерфейса. Восемь существующих проектов уже имеют проверенные переводы в `repo-descriptions.js`.

When creating a public repository, put both short translations into GitHub's single **Description** field using the `RU: … | EN: …` format. Existing descriptions can be edited in **About → Description**. The project will appear automatically on the next public repository sync. If a translation is unavailable, the card displays a localized message. The eight existing projects already have verified translations in `repo-descriptions.js`.

### Создание через CLI / CLI creation

GitHub предоставляет единое поле Description, поэтому оба текста вместе с метками должны помещаться в его лимит 350 символов. Для создания проекта с заполненными переводами используйте следующий помощник (требуются Node.js и авторизованный GitHub CLI):

```sh
gh auth login
node scripts/create-public-repo.mjs
```

Помощник запрашивает имя и оба текста, проверяет длину, показывает итоговое описание и спрашивает подтверждение публикации. Для предварительной проверки без создания репозитория добавьте `--dry-run`. При изменении описания одного из восьми существующих проектов используйте двуязычные метки, чтобы сохранённые переводы не устаревали. Каталог переводов применяется только при совпадении текущего исходного Description с проверенным.

The helper prompts for both descriptions, validates the combined 350-character limit, and asks for confirmation before creating a public repository in the Slipcast-dev account. Run with `--dry-run` to review without creating anything.

## Управление / Controls

Перетаскивайте сцену для вращения, масштабируйте колёсиком или двумя пальцами. Двойное касание пустого места возвращает начальный вид. На мобильном экране доступен список проектов. Музыка включена по умолчанию и запускается при первом взаимодействии, если браузер блокирует автовоспроизведение.

Drag to rotate, scroll or pinch to zoom, and double-click or double-tap empty space to reset the view. The mobile project list provides direct access to every card. Ambient audio starts on the first interaction if autoplay is restricted.
