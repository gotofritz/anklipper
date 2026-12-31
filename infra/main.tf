# This repository's settings, as they were on GitHub when frip wrote this file.
# ./modules/repository has the rules every repository shares, and the default of
# each argument left out here.

module "anklipper" {
  source = "./modules/repository"

  name        = "anklipper"
  description = "A clipper browser extneions to creates Anki cards"

  has_projects = true

  # The checks a pull request waits for, by job name, besides those of the shared
  # workflows pr-title.yml and ci-javascript.yml, which the module adds.
  required_checks = []
}
