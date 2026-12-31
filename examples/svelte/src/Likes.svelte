<script lang="ts">
  import 'small-replies/elements/like-button.js';

  // Stands in for your server. If it rejects, the like goes back, with a message.
  const saveLike = (liked: boolean) => new Promise<void>((resolve) => setTimeout(resolve, 400));
</script>

<reply-like-button
  count={5}
  onreply-change={(event) => event.detail.waitUntil(saveLike(event.detail.liked))}
></reply-like-button>
