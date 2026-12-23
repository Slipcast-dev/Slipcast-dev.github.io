# Нейронная сеть разработчика / Developer Neural Network

**Сайт / Live:** https://slipcast-dev.github.io/

Персональный статический сайт Slipcast-dev. Откройте `index.html` через статический HTTP-сервер:

```sh
python3 -m http.server 8766
```

Язык интерфейса определяется по настройкам браузера при первом посещении. Переключатель сохраняет выбранный язык. Публичные репозитории автоматически синхронизируются через GitHub API и образуют интерактивные узлы трёхмерной нейронной сети вокруг ядра разработчика. Последний успешно загруженный каталог и локальный резерв позволяют открыть проекты при сбое API. GitHub Actions обновляет резерв при публикации и каждые 15 минут. Каталог содержит даты обновления и последней отправки изменений, а также последний стабильный релиз (если он опубликован).

## Новые публичные репозитории / New public repositories

Публичные проекты появляются автоматически. Заполните поле **Description** на русском или английском. При очередной публикации (каждые 15 минут) GitHub Actions переводит недостающий текст локальной моделью Argos Translate. Можно также сразу указать оба проверенных варианта:

```text
RU: Утилита автоматизации задач для macOS. | EN: A task automation utility for macOS.
```

Сборка ищет иконку приложения среди публичных файлов проекта (например, AppIcon, logo, favicon) и преобразует её в компактный PNG. При отсутствии подходящего растрового изображения используется универсальная иконка. Ядро, связь и карточка получают общий уникальный цвет, воспроизводимо выбранный по ID репозитория. Оригинальная иконка вращается в ядре и рядом с названием карточки.

Public repositories appear automatically. Provide a Russian or English GitHub **Description**; GitHub Actions fills in the missing translation locally on its next scheduled deployment. Explicit bilingual descriptions take priority. The build also discovers public app icons and produces compact PNGs; a generic icon is used when no suitable image exists. New nodes receive unique, stable colors shared by the connection and card.

### Создание через CLI / CLI creation

GitHub предоставляет единое поле Description, поэтому оба текста вместе с метками должны помещаться в его лимит 350 символов. Для создания проекта с заполненными переводами используйте следующий помощник (требуются Node.js и авторизованный GitHub CLI):

```sh
gh auth login
node scripts/create-public-repo.mjs
```

Помощник запрашивает имя и оба текста, проверяет длину, показывает итоговое описание и спрашивает подтверждение публикации. Для предварительной проверки без создания репозитория добавьте `--dry-run`. При изменении исходного Description перевод автоматически обновляется.

The helper prompts for both descriptions, validates the combined 350-character limit, and asks for confirmation before creating a public repository in the Slipcast-dev account. Run with `--dry-run` to review without creating anything.

## Управление / Controls

Перетаскивайте сцену для вращения, масштабируйте колёсиком или двумя пальцами. Двойное касание пустого места возвращает начальный вид. На мобильном экране доступен список проектов. Музыка включена по умолчанию и запускается при первом взаимодействии, если браузер блокирует автовоспроизведение.

Drag to rotate, scroll or pinch to zoom, and double-click or double-tap empty space to reset the view. The mobile project list provides direct access to every card. Ambient audio starts on the first interaction if autoplay is restricted.
