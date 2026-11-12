<script setup lang="ts">
import { getErrorMessage } from '@/api/http'
import { getStorageLocationById } from '@/api/storageLocations.api'
import addIcon from '@/assets/add-storage-location.svg'
import StorageLocationCard from '@/components/StorageLocationCard.vue'
import DeleteStorageLocationDialog from '@/modals/DeleteStorageLocationDialog.vue'
import StorageLocationModal from '@/modals/StorageLocationModal.vue'
import { useStorageLocationsStore } from '@/stores/storageLocations.store'
import type { StorageLocation } from '@/types/storageLocation'
import { storeToRefs } from 'pinia'
import { onMounted, ref } from 'vue'

const store = useStorageLocationsStore()
const { locations, isLoading, error } = storeToRefs(store)
const isModalOpen = ref(false)
const editingLocation = ref<StorageLocation | null>(null)
const deletingLocation = ref<StorageLocation | null>(null)
const isDeleteOpen = ref(false)
const isDeleting = ref(false)
const isEditLoading = ref(false)
const deleteError = ref('')
const actionError = ref('')

function loadLocations(): void {
  void store.fetchLocations()
}

function openCreate(): void {
  editingLocation.value = null
  isModalOpen.value = true
}

async function openEdit(id: number): Promise<void> {
  if (isEditLoading.value) return

  isEditLoading.value = true
  actionError.value = ''

  try {
    editingLocation.value = await getStorageLocationById(id)
    isModalOpen.value = true
  } catch (err) {
    actionError.value = getErrorMessage(err)
  } finally {
    isEditLoading.value = false
  }
}

function openDelete(location: StorageLocation): void {
  deletingLocation.value = location
  deleteError.value = ''
  isDeleteOpen.value = true
}

async function confirmDelete(): Promise<void> {
  const location = deletingLocation.value
  if (!location || isDeleting.value) return

  isDeleting.value = true
  deleteError.value = ''

  try {
    await store.deleteLocation(location.id)
    isDeleteOpen.value = false
    deletingLocation.value = null
  } catch (err) {
    deleteError.value = getErrorMessage(err)
    store.error = null
  } finally {
    isDeleting.value = false
  }
}

onMounted(loadLocations)
</script>

<template>
  <section class="locations">
    <header class="intro">
      <div class="copy">
        <h1 class="heading">Места хранения</h1>
        <p class="description">
          Здесь вы можете управлять местами, где хранятся ваши книги. Добавляйте новые локации,
          редактируйте и просматривайте информацию.
        </p>
      </div>
      <button type="button" class="add" @click="openCreate">
        <img class="add-icon" :src="addIcon" alt="" width="79" height="79" />
        <span class="add-label">Добавить место хранения</span>
      </button>
    </header>

    <p v-if="isLoading" class="status" role="status">Загрузка мест хранения…</p>

    <div v-if="error" class="error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="retry" :disabled="isLoading" @click="loadLocations">
        Повторить
      </button>
    </div>

    <p v-else-if="!isLoading && locations.length === 0" class="status">Мест хранения пока нет.</p>

    <div v-if="actionError" class="error" role="alert">
      <p>{{ actionError }}</p>
    </div>

    <ul v-if="locations.length > 0" class="cards">
      <li v-for="location in locations" :key="location.id">
        <StorageLocationCard :location="location" @edit="openEdit" @delete="openDelete" />
      </li>
    </ul>

    <StorageLocationModal v-model="isModalOpen" :location="editingLocation" />
    <DeleteStorageLocationDialog
      v-model="isDeleteOpen"
      :name="deletingLocation?.title ?? ''"
      :pending="isDeleting"
      :error="deleteError"
      @confirm="confirmDelete"
    />
  </section>
</template>

<style scoped>
.locations {
  display: flex;
  flex-direction: column;
  gap: 32px;
  align-items: flex-start;
  width: 100%;
  padding: 40px 54px 48px;
}

.intro {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
  min-height: 171px;
}

.copy {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: min(650px, 100%);
}

.heading {
  font-family: Lora, Georgia, serif;
  font-size: 62px;
  font-weight: 400;
  line-height: 1.1;
  color: #f9fcff;
}

.description {
  max-width: 560px;
  font-family: Arimo, Arial, sans-serif;
  font-size: 19px;
  font-weight: 400;
  line-height: 1.45;
  color: #f9fcff;
}

.add {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 15px;
  align-items: center;
  width: 158px;
  margin: 0;
  padding: 8px 0 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #f9fcff;
  cursor: pointer;
}

.add:hover {
  background: transparent;
}

.add-icon {
  flex-shrink: 0;
  transition: all 0.3s ease-in-out;
}

.add-icon:hover {
  transform: scale(1.1);
}

.add-label {
  font-family: Arimo, Arial, sans-serif;
  font-size: 17px;
  font-weight: 400;
  line-height: 1.4;
  text-align: center;
}

.status {
  font-family: Arimo, Arial, sans-serif;
  font-size: 19px;
  color: #f9fcff;
}

.error {
  display: grid;
  gap: 12px;
  justify-items: start;
  color: #f9fcff;
}

.retry {
  border: 0;
  border-radius: 40px;
  background: #809fc0;
  color: #fff;
  font-family: Arimo, Arial, sans-serif;
  font-size: 16px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 27px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 1100px) {
  .locations {
    padding: 32px 24px 40px;
  }

  .heading {
    font-size: 48px;
  }

  .cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .intro {
    flex-direction: column;
    min-height: 0;
  }

  .heading {
    font-size: 40px;
  }

  .add {
    align-items: flex-start;
    width: auto;
    padding-top: 0;
  }

  .add-label {
    text-align: left;
  }

  .cards {
    grid-template-columns: 1fr;
  }
}
</style>
