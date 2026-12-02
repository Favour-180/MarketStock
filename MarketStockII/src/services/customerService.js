function customerService(repo) {
  function listOwing() {
    return repo.findOwing();
  }
  return { listOwing };
}

module.exports = { customerService };
