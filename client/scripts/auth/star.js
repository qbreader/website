import account from '../accounts.js';

export default class star {
  static starredSvg = '<i class="bi bi-star-fill"></i>';
  static unstarredSvg = '<i class="bi bi-star"></i>';
  // fetched once per page, so that each question doesn't need its own request
  static bonusIds = null;
  static tossupIds = null;

  static async starBonus (bonusId) {
    return fetch('/auth/stars/star-bonus', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bonus_id: bonusId })
    }).then(response => {
      if (response.status === 401) {
        const toast = new bootstrap.Toast(document.getElementById('star-toast'));
        toast.show();
      } else if (!response.ok) {
        window.alert('There was an error starring the bonus.');
      }
      return response.ok;
    }).catch(_error => {
      window.alert('There was an error starring the bonus.');
      return false;
    }).finally(() => { star.bonusIds = null; });
  }

  static async starTossup (tossupId) {
    return fetch('/auth/stars/star-tossup', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tossup_id: tossupId })
    }).then(response => {
      if (response.status === 401) {
        const toast = new bootstrap.Toast(document.getElementById('star-toast'));
        toast.show();
      } else if (!response.ok) {
        window.alert('There was an error starring the bonus.');
      }
      return response.ok;
    }).catch(_error => {
      window.alert('There was an error starring the bonus.');
      return false;
    }).finally(() => { star.tossupIds = null; });
  }

  static async unstarBonus (bonusId) {
    return fetch('/auth/stars/unstar-bonus', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bonus_id: bonusId })
    }).then(response => {
      if (response.status === 401) {
        const toast = new bootstrap.Toast(document.getElementById('star-toast'));
        toast.show();
      } else if (!response.ok) {
        window.alert('There was an error unstarring the bonus.');
      }
      return response.ok;
    }).catch(_error => {
      window.alert('There was an error unstarring the bonus.');
      return false;
    }).finally(() => { star.bonusIds = null; });
  }

  static async unstarTossup (tossupId) {
    return fetch('/auth/stars/unstar-tossup', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tossup_id: tossupId })
    }).then(response => {
      if (response.status === 401) {
        const toast = new bootstrap.Toast(document.getElementById('star-toast'));
        toast.show();
      } else if (!response.ok) {
        window.alert('There was an error unstarring the bonus.');
      }
      return response.ok;
    }).catch(_error => {
      window.alert('There was an error unstarring the bonus.');
      return false;
    }).finally(() => { star.tossupIds = null; });
  }

  static async isStarredBonus (bonusId) {
    star.bonusIds ??= star.getStarredBonusIds();
    return await star.bonusIds
      .then(ids => ids.includes(bonusId))
      .catch(_error => {
        star.bonusIds = null;
        return false;
      });
  }

  static async isStarredTossup (tossupId) {
    star.tossupIds ??= star.getStarredTossupIds();
    return await star.tossupIds
      .then(ids => ids.includes(tossupId))
      .catch(_error => {
        star.tossupIds = null;
        return false;
      });
  }

  static async getStarredTossups () {
    return await fetch('/auth/stars/tossups')
      .then(response => response.json())
      .then(tossups => tossups);
  }

  static async getStarredBonuses () {
    return await fetch('/auth/stars/bonuses')
      .then(response => response.json())
      .then(bonuses => bonuses);
  }

  static async getStarredTossupIds () {
    if (!(await account.getUsername())) {
      return [];
    }

    return await fetch('/auth/stars/tossup-ids')
      .then(response => response.json())
      .then(ids => ids);
  }

  static async getStarredBonusIds () {
    if (!(await account.getUsername())) {
      return [];
    }

    return await fetch('/auth/stars/bonus-ids')
      .then(response => response.json())
      .then(ids => ids);
  }

  static async clearStarredTossups () {
    const response = await fetch('/auth/stars/clear-tossup-stars', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      window.alert('There was an error clearing starred tossups.');
    }

    const { count } = await response.json();
    if (count) {
      window.alert(`Cleared ${count} starred tossups.`);
    }
  }

  static async clearStarredBonuses () {
    const response = await fetch('/auth/stars/clear-bonus-stars', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      window.alert('There was an error clearing starred bonuses.');
    }

    const { count } = await response.json();
    if (count) {
      window.alert(`Cleared ${count} starred bonuses.`);
    }
  }
}
