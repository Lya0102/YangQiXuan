/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台-评论管理（列表/删除，评论为可选实体）
 */
if (yangAdminCheck()) {
  yangAdminLayout('评论管理');
  const box = document.getElementById('yang_admin_content');

  async function yangLoad() {
    box.innerHTML = `<div class="yang_admin_card">
      <table class="yang_table">
        <thead><tr><th>ID</th><th>评论内容</th><th>用户</th><th>所属歌单</th><th>时间</th><th>操作</th></tr></thead>
        <tbody id="yang_comment_tbody"></tbody>
      </table>
    </div>`;

    const tbody = document.getElementById('yang_comment_tbody');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:30px"><span class="yang_spinner"></span></td></tr>';
    try {
      const list = await yangApiService.commentList();
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#999;padding:30px">暂无评论</td></tr>';
        return;
      }
      tbody.innerHTML = list
        .map(
          (c) => `
        <tr>
          <td>${c.id}</td>
          <td>${yangEscape(c.content)}</td>
          <td>${yangEscape(c.nickname || c.username || '未知')}</td>
          <td>#${c.playlist_id}</td>
          <td>${yangFormatDate(c.created_at)}</td>
          <td><button class="yang_btn_sm_del" data-id="${c.id}">删除</button></td>
        </tr>`
        )
        .join('');

      tbody.querySelectorAll('.yang_btn_sm_del').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('确定删除该评论吗？')) return;
          try {
            await yangApiService.commentDelete(btn.dataset.id);
            yangToast('删除成功');
            yangLoad();
          } catch (e) {
            yangToast(e.message);
          }
        });
      });
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#999;padding:30px">${yangEscape(e.message)}</td></tr>`;
    }
  }

  yangLoad();
}
