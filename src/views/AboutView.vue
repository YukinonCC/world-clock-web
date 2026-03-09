<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h2 class="text-xl font-semibold text-slate-900">关于项目</h2>
    <p class="mt-3 text-sm leading-6 text-slate-600">
      这是一个纯前端、极简风格的世界时钟应用。数据仅保存在你的浏览器 LocalStorage 中，不会上传到云端。
    </p>
    <ul class="mt-4 space-y-2 text-sm text-slate-600">
      <li>• 单一全局时钟源，每秒统一刷新。</li>
      <li>• 基于 Day.js + IANA 时区，自动处理 DST 夏令时。</li>
      <li>• 支持城市模糊搜索与本地持久化。</li>
    </ul>
  </section>
</template>
