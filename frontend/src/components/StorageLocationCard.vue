<script setup lang="ts">
import menuIcon from '@/assets/storage-location-menu.svg'
import { isDisplayablePhoto, type StorageLocation } from '@/types/storageLocation'
import { ref } from 'vue'

const props = defineProps<{
  location: StorageLocation
}>()

const emit = defineEmits<{
  edit: [id: number]
  delete: [location: StorageLocation]
}>()

const photoFailed = ref(false)
const isMenuOpen = ref(false)

function toggleMenu(): void {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu(): void {
  isMenuOpen.value = false
}

function onEdit(): void {
  closeMenu()
  emit('edit', props.location.id)
}

function onDelete(): void {
  closeMenu()
  emit('delete', props.location)
}
</script>

<template>
  <article class="card" :class="{ 'is-menu-open': isMenuOpen }">
    <div class="photo-frame">
      <img
        v-if="isDisplayablePhoto(location.photo) && !photoFailed"
        class="photo"
        :src="location.photo"
        :alt="location.title"
        @error="photoFailed = true"
      />
    </div>
    <div class="info">
      <h2 class="title">
        <RouterLink
          class="title-link"
          :to="{ name: 'storage-location-detail', params: { id: String(location.id) } }"
        >
          {{ location.title }}
        </RouterLink>
      </h2>
      <p class="location">{{ location.description }}</p>
      <div class="meta">
        <p class="location">Расположение: {{ location.address }}</p>
        <div class="menu-wrap">
          <button
            type="button"
            class="menu-button"
            aria-label="Действия с местом хранения"
            aria-haspopup="menu"
            :aria-expanded="isMenuOpen"
            @click.stop="toggleMenu"
          >
            <img class="menu" :src="menuIcon" alt="" width="11" height="21" />
          </button>
          <ul v-if="isMenuOpen" class="menu-list" role="menu">
            <li role="none">
              <button type="button" class="menu-item" role="menuitem" @click="onEdit">
                Редактировать
              </button>
            </li>
            <li role="none">
              <button type="button" class="menu-item" role="menuitem" @click="onDelete">
                Удалить
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: flex-start;
  width: 100%;
  height: 100%;
  min-height: 285px;
  padding: 16px;
  overflow: hidden;
  border-radius: 17px;
  background: #c4d7e7;
  color: inherit;
}

.card.is-menu-open {
  z-index: 3;
  overflow: visible;
}

.photo-frame {
  flex-shrink: 0;
  width: 100%;
  height: 160px;
  overflow: hidden;
  border-radius: 6px;
  background: #b7cce0;
}

.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 0 3px;
}

.title {
  font-family: Lora, Georgia, serif;
  font-size: 23px;
  font-weight: 400;
  line-height: 1.1;
  color: #244a73;
}

.title-link {
  color: inherit;
  text-decoration: none;
}

.title-link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.meta {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.location {
  min-width: 0;
  overflow: hidden;
  font-family: Arimo, Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: normal;
  color: #6184ab;
  text-overflow: ellipsis;
}

.menu-wrap {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
}

.menu-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
}

.menu-button:hover {
  background: rgb(249 252 255 / 55%);
}

.menu {
  width: 11px;
  height: 21px;
  max-width: none;
}

.menu-list {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 1;
  min-width: 180px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
  border-radius: 10px;
  background: #f9fcff;
  box-shadow: 0 12px 28px rgb(36 74 115 / 18%);
}

.menu-item {
  display: flex;
  justify-content: flex-start;
  width: 100%;
  margin: 0;
  padding: 10px 16px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #244a73;
  font-family: Arimo, Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: normal;
  text-align: left;
  cursor: pointer;
}

.menu-item:hover {
  background: #e7f1fa;
}
</style>
