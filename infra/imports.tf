# What the repository already had on GitHub, adopted into Terraform's state by
# the first apply. After that, these blocks do nothing and can go.

import {
  to = module.anklipper.github_repository.this
  id = "anklipper"
}

import {
  to = module.anklipper.github_branch_default.this
  id = "anklipper"
}

import {
  to = module.anklipper.github_repository_ruleset.default_branch
  id = "anklipper:21196120"
}
