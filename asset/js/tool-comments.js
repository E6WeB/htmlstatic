/**
 * StaticStack — Community Discussions Widget for Tool & Blog Pages
 * Links directly to the StaticStack Community Forum.
 */
(function () {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initToolComments() {
    var app = document.getElementById('tool-comments-app');
    if (!app) return;
    var slug = app.getAttribute('data-tool-slug');
    if (!slug) return;

    function loadAndRender() {
      fetch('/community/api?action=tool_comments&slug=' + encodeURIComponent(slug), {
        credentials: 'same-origin'
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var discussions = data.discussions || [];
          var threadId = data.topic_id || null;

          var discussUrl = threadId
            ? '/community/topic?id=' + encodeURIComponent(threadId)
            : '/community/?channel=tools-discussion&tool=' + encodeURIComponent(slug) + '&compose=1';
          var filterUrl = '/community/?channel=tools-discussion&tool=' + encodeURIComponent(slug);
          var ctaLabel = threadId ? 'Join Discussion in Community' : 'Discuss in Community';

          if (discussions.length) {
            var listHtml =
              '<ul style="list-style:none; margin:0 0 1rem; padding:0; display:grid; gap:0.5rem;">' +
                discussions.map(function (d) {
                  var solved = d.accepted_reply_id
                    ? '<span style="font-size:0.72rem; font-weight:700; color:#10b981; margin-right:0.4rem;">✓ Solved</span>'
                    : '';
                  var replies = Number(d.reply_count || 0);
                  var votes = Number(d.score || 0);
                  return (
                    '<li style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; padding:0.75rem 0.95rem; background:var(--bg-muted); border:1px solid var(--border-color); border-radius:var(--radius-md);">' +
                      '<a href="/community/topic?id=' + encodeURIComponent(d.id) + '" style="color:var(--text-main); font-weight:600; font-size:0.9rem; text-decoration:none; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
                        solved + escapeHtml(d.title) +
                      '</a>' +
                      '<span style="color:var(--text-muted); font-size:0.78rem; white-space:nowrap;">' +
                        votes + (Math.abs(votes) === 1 ? ' vote' : ' votes') + ' · ' + replies + (replies === 1 ? ' reply' : ' replies') +
                      '</span>' +
                    '</li>'
                  );
                }).join('') +
              '</ul>';

            app.innerHTML =
              '<div class="tool-community-cta">' +
                listHtml +
                '<div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap; margin-top:1rem;">' +
                  '<a href="' + filterUrl + '" class="btn btn-secondary btn-sm">View all threads</a>' +
                  '<a href="' + discussUrl + '" class="btn btn-primary">' + ctaLabel + '</a>' +
                '</div>' +
              '</div>';
          } else {
            app.innerHTML =
              '<div class="tool-community-cta" style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap;">' +
                '<p style="margin:0; font-size:0.9rem; color:var(--text-muted);">No community discussions for this yet. Start the conversation in the forum!</p>' +
                '<a href="' + discussUrl + '" class="btn btn-primary">' + ctaLabel + '</a>' +
              '</div>';
          }
        })
        .catch(function () {
          app.innerHTML =
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap;">' +
              '<p style="color:var(--text-muted); font-size:0.9rem; margin:0;">Join the conversation in the StaticStack Community.</p>' +
              '<a href="/community/?channel=tools-discussion&tool=' + encodeURIComponent(slug) + '" class="btn btn-primary">Discuss in Community</a>' +
            '</div>';
        });
    }

    loadAndRender();
  }

  document.addEventListener('DOMContentLoaded', initToolComments);
})();
