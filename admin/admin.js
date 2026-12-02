/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台管理公共框架——鉴权拦截、侧边栏布局、通用 CRUD 引擎、模态框
 */

// ============ 鉴权拦截：未登录跳转后台登录页 ============
function yangAdminCheck() {
  if (!yangAuth.isLogin()) {
    location.href = 'index.html';
    return false;
  }
  return true;
}

// ============ 后台布局 ============
function yangAdminLayout(title) {
  const page = document.body.dataset.page || 'dashboard';
  const sidebar = document.getElementById('yang_admin_sidebar');
  const header = document.getElementById('yang_admin_header');

  const user = yangAuth.getUser() || { nickname: '管理员', username: 'admin' };
  const initial = (user.nickname || user.username || 'A').slice(0, 1).toUpperCase();

  const navs = [
    { key: 'dashboard', label: '仪表盘', href: 'dashboard.html', icon: yangIcons.chart },
    { key: 'songs', label: '歌曲管理', href: 'songs.html', icon: yangIcons.music },
    { key: 'playlists', label: '歌单管理', href: 'playlists.html', icon: yangIcons.list },
    { key: 'users', label: '用户管理', href: 'users.html', icon: yangIcons.user },
    { key: 'comments', label: '评论管理', href: 'comments.html', icon: yangIcons.comment },
  ];

  if (sidebar) {
    sidebar.innerHTML = `
      <div class="yang_admin_logo">
        ${yangIcons.logo}<span>网易云音乐 · 后台</span>
      </div>
      <nav class="yang_admin_nav">
        ${navs
          .map(
            (n) => `<a href="${n.href}" class="${n.key === page ? 'yang_active' : ''}">${n.icon} ${n.label}</a>`
          )
          .join('')}
      </nav>
      <div style="padding:16px 22px;border-top:1px solid rgba(255,255,255,0.08)">
        <a href="../index.html" style="color:#c8cdd4;font-size:13px">← 返回前台</a>
      </div>`;
  }

  if (header) {
    header.innerHTML = `
      <h1 class="yang_admin_title">${title}</h1>
      <div class="yang_admin_user">
        <span class="yang_avatar">${yangEscape(initial)}</span>
        <span>${yangEscape(user.nickname || user.username)}</span>
        <button class="yang_btn" id="yang_admin_logout">退出登录</button>
      </div>`;
    document.getElementById('yang_admin_logout').addEventListener('click', () => {
      yangAuth.clear();
      yangToast('已退出登录');
      setTimeout(() => (location.href = 'index.html'), 500);
    });
  }
}

// ============ 模态框 ============
function yangAdminModal(title, fields, onSubmit) {
  const mask = document.getElementById('yang_admin_modal_mask');
  mask.innerHTML = `
    <div class="yang_modal">
      <h3>${title}</h3>
      <form id="yang_modal_form">
        ${fields
          .map(
            (f) => `
          <div class="yang_form_item">
            <label>${f.label}${f.required ? ' <span style="color:#d33">*</span>' : ''}</label>
            ${
              f.type === 'textarea'
                ? `<textarea name="${f.key}" style="width:100%;min-height:70px;border:1px solid #ebebeb;border-radius:6px;padding:8px;resize:none;font-size:13px">${yangEscape(f.value || '')}</textarea>`
                : `<input type="${f.type || 'text'}" name="${f.key}" value="${yangEscape(f.value || '')}" style="width:100%;height:38px;border:1px solid #ebebeb;border-radius:6px;padding:0 10px;font-size:13px">`
            }
          </div>`
          )
          .join('')}
        <div class="yang_modal_actions">
          <button type="button" class="yang_btn" id="yang_modal_cancel">取消</button>
          <button type="submit" class="yang_btn yang_btn_primary">确定</button>
        </div>
      </form>
    </div>`;
  mask.classList.add('yang_show');

  mask.querySelector('#yang_modal_cancel').addEventListener('click', yangAdminCloseModal);
  mask.querySelector('#yang_modal_form').addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {};
    fields.forEach((f) => {
      data[f.key] = formData.get(f.key);
      if (f.type === 'number') data[f.key] = Number(data[f.key]);
    });
    onSubmit(data);
  });
}

function yangAdminCloseModal() {
  const mask = document.getElementById('yang_admin_modal_mask');
  if (mask) mask.classList.remove('yang_show');
}

// ============ 通用 CRUD 引擎 ============
function yangAdminCrud(config) {
  // config: { title, api:{list,add,update,remove}, columns:[{key,label,render?}], fields:[{key,label,type,required}] }
  // 说明：config.api 的四个方法统一来自 js/api.js 的 yangApiService，保证接口调用集中在同一文件。
  const state = { page: 1, size: 10, kw: '', total: 0 };
  const box = document.getElementById('yang_admin_content');

  // 渲染工具栏 + 表格 + 分页
  box.innerHTML = `
    <div class="yang_admin_card">
      <div class="yang_admin_toolbar">
        <input type="text" id="yang_crud_kw" placeholder="搜索…">
        <button class="yang_btn yang_btn_primary" id="yang_crud_search">搜索</button>
        <div class="yang_spacer"></div>
        <button class="yang_btn yang_btn_primary" id="yang_crud_add">+ 新增</button>
      </div>
      <table class="yang_table">
        <thead><tr>${config.columns.map((c) => `<th>${c.label}</th>`).join('')}<th>操作</th></tr></thead>
        <tbody id="yang_crud_tbody"></tbody>
      </table>
      <div class="yang_pagination" id="yang_crud_pagination"></div>
    </div>`;

  async function yangLoad() {
    const tbody = document.getElementById('yang_crud_tbody');
    tbody.innerHTML = '<tr><td colspan="99" style="text-align:center;padding:30px"><span class="yang_spinner"></span></td></tr>';
    try {
      const data = await config.api.list({ page: state.page, size: state.size, kw: state.kw });
      state.total = data.total;

      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="99" style="text-align:center;color:#999;padding:30px">暂无数据</td></tr>';
      } else {
        tbody.innerHTML = data.list
          .map(
            (row, i) => `
          <tr>
            ${config.columns
              .map((c) => `<td>${c.render ? c.render(row) : yangEscape(row[c.key])}</td>`)
              .join('')}
            <td>
              <div class="yang_table_actions">
                <button class="yang_btn_sm_edit" data-id="${row.id}">编辑</button>
                <button class="yang_btn_sm_del" data-id="${row.id}">删除</button>
              </div>
            </td>
          </tr>`
          )
          .join('');
      }
      yangRenderPagination();
      yangBindActions(data.list);
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="99" style="text-align:center;color:#999;padding:30px">${yangEscape(e.message)}</td></tr>`;
    }
  }

  function yangRenderPagination() {
    const box2 = document.getElementById('yang_crud_pagination');
    const pages = Math.ceil(state.total / state.size) || 1;
    if (pages <= 1) {
      box2.innerHTML = '';
      return;
    }
    let html = `<button class="yang_page_btn" data-p="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>上一页</button>`;
    for (let i = 1; i <= pages; i++) {
      html += `<button class="yang_page_btn ${i === state.page ? 'yang_active' : ''}" data-p="${i}">${i}</button>`;
    }
    html += `<button class="yang_page_btn" data-p="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''}>下一页</button>`;
    box2.innerHTML = html;
    box2.querySelectorAll('.yang_page_btn').forEach((b) => {
      b.addEventListener('click', () => {
        const p = Number(b.dataset.p);
        if (p < 1 || p > pages) return;
        state.page = p;
        yangLoad();
      });
    });
  }

  function yangBindActions(list) {
    const tbody = document.getElementById('yang_crud_tbody');
    tbody.querySelectorAll('.yang_btn_sm_edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = list.find((r) => r.id === Number(btn.dataset.id));
        yangOpenForm(row);
      });
    });
    tbody.querySelectorAll('.yang_btn_sm_del').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('确定删除该条数据吗？')) return;
        try {
          await config.api.remove(btn.dataset.id);
          yangToast('删除成功');
          yangLoad();
        } catch (e) {
          yangToast(e.message);
        }
      });
    });
  }

  function yangOpenForm(row) {
    const fields = config.fields.map((f) => ({ ...f, value: row ? row[f.key] : '' }));
    yangAdminModal(row ? '编辑' : '新增', fields, async (data) => {
      // 简单校验必填
      for (const f of config.fields) {
        if (f.required && !String(data[f.key] || '').trim()) {
          yangToast(`${f.label}不能为空`);
          return;
        }
      }
      try {
        if (row) {
          await config.api.update(row.id, data);
          yangToast('修改成功');
        } else {
          await config.api.add(data);
          yangToast('新增成功');
        }
        yangAdminCloseModal();
        yangLoad();
      } catch (e) {
        yangToast(e.message);
      }
    });
  }

  document.getElementById('yang_crud_search').addEventListener('click', () => {
    state.kw = document.getElementById('yang_crud_kw').value.trim();
    state.page = 1;
    yangLoad();
  });
  document.getElementById('yang_crud_kw').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      state.kw = e.target.value.trim();
      state.page = 1;
      yangLoad();
    }
  });
  document.getElementById('yang_crud_add').addEventListener('click', () => yangOpenForm(null));

  yangLoad();
}
