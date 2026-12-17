<script setup>
// Підвал із контактами
const contacts = { email: 'zhenia.pugach2019@gmail.com', phone: '+380 97 637 38 11' }
</script>

<template>
  <footer class="footer">
    <p>
      Email: <a :href="`mailto:${contacts.email}`">{{ contacts.email }}</a> | Телефон: {{ contacts.phone }}
    </p>
    <p>&copy; 2024 Демо-сайт Vue</p>
  </footer>
</template>
